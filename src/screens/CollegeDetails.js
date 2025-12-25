import { useEffect, useState, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Animated,
  Modal,
  TextInput,
} from "react-native";
import {
  getColleges,
  approveCollege,
  rejectCollege,
  deleteCollege,
} from "../services/collegeService";
import { useNavigation, useRoute } from "@react-navigation/native";

const CollegeDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [college, setCollege] = useState(route.params?.college || null);
  const [reasonModal, setReasonModal] = useState({ visible: false, id: null, text: "" });
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const [feedback, setFeedback] = useState({ visible: false, message: "" });

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => loadCollege(college?.id));
    return unsubscribe;
  }, [navigation, college?.id]);

  const loadCollege = async (id) => {
    if (!id) return;
    const res = await getColleges();
    const found = (res?.data || []).find((c) => c.id === id);
    if (found) setCollege(found);
  };

  const showFeedback = (message) => {
    setFeedback({ visible: true, message });
    feedbackAnim.setValue(0);
    Animated.sequence([
      Animated.timing(feedbackAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(900),
      Animated.timing(feedbackAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setFeedback({ visible: false, message: "" }));
  };

  const confirmApprove = (id) => {
    Alert.alert("Confirm", "Are you sure you want to approve this college?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Approve",
        onPress: async () => {
          await approveCollege(id);
          await loadCollege(id);
          showFeedback("Approved");
        },
      },
    ]);
  };

  const confirmReject = (id, reason) => {
    Alert.alert("Confirm", "Are you sure you want to reject this college?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, reject",
        onPress: async () => {
          await rejectCollege(id, reason);
          await loadCollege(id);
          setReasonModal({ visible: false, id: null, text: "" });
          showFeedback("Rejected");
        },
      },
    ]);
  };

  const confirmDelete = (id) => {
    Alert.alert("Confirm", "Are you sure you want to delete this college?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteCollege(id);
          showFeedback("Deleted");
          navigation.goBack();
        },
      },
    ]);
  };

  if (!college) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>College not found</Text>
      </SafeAreaView>
    );
  }

  const statusDisplay =
    college.status === "APPROVED"
      ? "Approved"
      : college.status === "REJECTED"
      ? "Rejected"
      : "Pending";

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{college.name}</Text>
      <View style={styles.badgeRow}>
        <Text
          style={[
            styles.statusBadge,
            college.status === "APPROVED" && styles.badgeApproved,
            college.status === "REJECTED" && styles.badgeRejected,
            college.status === "PENDING" && styles.badgePending,
          ]}
        >
          {statusDisplay}
        </Text>
      </View>

      {college.status === "REJECTED" && !!college.rejectionReason && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Rejection Reason</Text>
          <Text style={styles.sectionText}>{college.rejectionReason}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Created</Text>
        <Text style={styles.sectionText}>{new Date(college.createdAt).toDateString()}</Text>
      </View>

      <View style={styles.actions}>
        {college.status === "APPROVED" && (
          <>
            <Pressable
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={() => setReasonModal({ visible: true, id: college.id, text: "" })}
            >
              <Text style={styles.actionText}>Reject</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => confirmDelete(college.id)}
            >
              <Text style={styles.actionText}>Delete</Text>
            </Pressable>
          </>
        )}
        {college.status === "REJECTED" && (
          <>
            <Pressable
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={() => confirmApprove(college.id)}
            >
              <Text style={styles.actionText}>Approve</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => confirmDelete(college.id)}
            >
              <Text style={styles.actionText}>Delete</Text>
            </Pressable>
          </>
        )}
      </View>

      {feedback.visible && (
        <Animated.View
          style={[
            styles.feedback,
            {
              opacity: feedbackAnim,
              transform: [
                {
                  translateY: feedbackAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </Animated.View>
      )}

      <Modal
        animationType="fade"
        transparent
        visible={reasonModal.visible}
        onRequestClose={() => setReasonModal({ visible: false, id: null, text: "" })}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reject College</Text>
            <Text style={styles.modalSubtitle}>Reason (required)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter rejection reason"
              placeholderTextColor="#94A3B8"
              value={reasonModal.text}
              onChangeText={(text) => setReasonModal((prev) => ({ ...prev, text }))}
              multiline
            />
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtn, styles.modalCancel]}
                onPress={() => setReasonModal({ visible: false, id: null, text: "" })}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, styles.modalConfirm]}
                onPress={() => {
                  const reason = reasonModal.text.trim();
                  if (!reason) return;
                  confirmReject(reasonModal.id, reason);
                }}
              >
                <Text style={styles.modalBtnText}>Reject</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CollegeDetails;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#EDF2FB" },
  title: { fontSize: 24, fontWeight: "800", color: "#0F172A", marginBottom: 10 },
  badgeRow: { flexDirection: "row", marginBottom: 12 },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    fontWeight: "700",
    color: "#0F172A",
    backgroundColor: "#E2E8F0",
  },
  badgeApproved: { backgroundColor: "#DCFCE7", color: "#166534" },
  badgeRejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
  badgePending: { backgroundColor: "#FEF3C7", color: "#92400E" },
  section: { marginBottom: 14 },
  sectionLabel: { fontWeight: "700", color: "#475569", marginBottom: 4 },
  sectionText: { color: "#0F172A" },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  approveBtn: { backgroundColor: "#16A34A" },
  rejectBtn: { backgroundColor: "#DC2626" },
  deleteBtn: { backgroundColor: "#1F2937" },
  actionText: { color: "#fff", fontWeight: "700" },
  feedback: {
    position: "absolute",
    bottom: 24,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  feedbackText: { color: "#0F172A", fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginBottom: 6 },
  modalSubtitle: { color: "#475569", marginBottom: 10 },
  modalInput: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    minHeight: 80,
    padding: 12,
    marginBottom: 12,
    color: "#0F172A",
  },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
  modalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modalCancel: { backgroundColor: "#FFFFFF" },
  modalConfirm: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  modalBtnText: { color: "#0F172A", fontWeight: "700" },
});
