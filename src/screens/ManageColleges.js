import { useEffect, useRef, useState } from "react";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  Animated,
  Modal,
} from "react-native";
import {
  getColleges,
  approveCollege,
  rejectCollege,
  deleteCollege,
} from "../services/collegeService";
import { clearToken } from "../utils/storage";
import { useNavigation, useRoute } from "@react-navigation/native";

const ManageColleges = () => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-280)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const [feedback, setFeedback] = useState({ visible: false, type: "", message: "" });
  const [reasonModal, setReasonModal] = useState({ visible: false, id: null, text: "" });
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadRequests);
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (route.params?.filter) {
      setFilterStatus(route.params.filter);
    }
  }, [route.params?.filter]);

  const loadRequests = async () => {
    const res = await getColleges();
    const list = res?.data || [];
    setRequests(
      list.map((item) => ({
        ...item,
        status: normalizeStatus(item.status),
        statusCode: (item.status || "").toUpperCase(),
        collegeName: item.collegeName || item.name || "",
        adminEmail: item.adminEmail || "",
        description:
          item.description ||
          (item.createdAt ? `Created on ${new Date(item.createdAt).toDateString()}` : ""),
        rejectionReason: item.rejectionReason || "",
      }))
    );
  };

  const normalizeStatus = (status) => {
    switch ((status || "").toUpperCase()) {
      case "APPROVED":
        return "Approved";
      case "REJECTED":
        return "Rejected";
      default:
        return "Pending";
    }
  };

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      (r.collegeName || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.adminEmail || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" ? true : r.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (id) => {
    Alert.alert(
      "Confirm",
      "Are you sure you want to approve this college?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: async () => {
            await approveCollege(id);
            await loadRequests();
            showFeedback("approved", "Approved");
          },
        },
      ]
    );
  };

  const handleReject = async (id) => {
    setReasonModal({ visible: true, id, text: "" });
  };

  const handleDelete = async (id) => {
    Alert.alert(
      "Confirm",
      "Delete this request permanently?",
      [
        { text: "Cancel" },
        {
          text: "Delete",
          onPress: async () => {
            await deleteCollege(id);
            await loadRequests();
            showFeedback("deleted", "Deleted");
          },
        },
      ]
    );
  };

  const showFeedback = (type, message) => {
    setFeedback({ visible: true, type, message });
    feedbackAnim.setValue(0);
    Animated.sequence([
      Animated.timing(feedbackAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.delay(900),
      Animated.timing(feedbackAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setFeedback({ visible: false, type: "", message: "" }));
  };

  const toggleSidebar = () => {
    const next = !isSidebarOpen;
    setIsSidebarOpen(next);
    Animated.timing(slideAnim, {
      toValue: next ? 0 : -280,
      duration: 260,
      useNativeDriver: true,
    }).start();
  };

  const handleLogout = async () => {
    await clearToken();
    navigation.replace("SuperAdminLogin");
  };

  const handleDashboard = () => {
    navigation.navigate("SuperAdminDashboard");
    if (isSidebarOpen) toggleSidebar();
  };

  const handleManage = () => {
    if (isSidebarOpen) toggleSidebar();
  };

  const renderItem = ({ item }) => (
    <Pressable
      onPress={() => {
        if (item.status === "Approved" || item.status === "Rejected") {
          navigation.navigate("CollegeDetails", { college: { ...item, status: item.statusCode } });
        }
      }}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.name}>{item.collegeName}</Text>
          <Text style={styles.email}>{item.adminEmail}</Text>
        </View>
        <Text style={[styles.statusBadge, styles[item.status.toLowerCase()]]}>
          {item.status}
        </Text>
      </View>

      <Text style={styles.desc}>{item.description}</Text>

      <View style={styles.actions}>
        {item.status === "Pending" && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.btn,
                styles.approve,
                pressed && styles.btnPressed,
              ]}
              onPress={() => handleApprove(item.id)}
            >
              <Text style={styles.btnText}>Approve</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btn,
                styles.reject,
                pressed && styles.btnPressed,
              ]}
              onPress={() => handleReject(item.id)}
            >
              <Text style={styles.btnText}>Reject</Text>
            </Pressable>
          </>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.btn,
            styles.delete,
            pressed && styles.btnPressed,
          ]}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.btnText}>Delete</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={toggleSidebar} style={styles.hamburger}>
          <View style={styles.line} />
          <View style={styles.line} />
          <View style={styles.line} />
        </Pressable>
        <Text style={styles.title}>Manage Colleges</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search by college or email"
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>

      <View style={styles.filters}>
        {["All", "Pending", "Approved", "Rejected"].map((status) => (
          <Pressable
            key={status}
            style={({ pressed }) => [
              styles.filterBtn,
              filterStatus === status && styles.activeFilter,
              pressed && styles.pressedFilter,
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text
              style={[
                styles.filterText,
                filterStatus === status && styles.filterTextActive,
              ]}
            >
              {status}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {filterStatus === "All"
              ? "No matching requests"
              : `No ${filterStatus.toLowerCase()} requests`}
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
      />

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
                  Alert.alert(
                    "Confirm",
                    "Are you sure you want to reject this college?",
                    [
                      { text: "No", style: "cancel" },
                      {
                        text: "Yes, reject",
                        onPress: async () => {
                          await rejectCollege(reasonModal.id, reason);
                          await loadRequests();
                          setReasonModal({ visible: false, id: null, text: "" });
                          showFeedback("rejected", "Rejected");
                        },
                      },
                    ]
                  );
                }}
              >
                <Text style={styles.modalBtnText}>Reject</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {feedback.visible && (
        <Animated.View
          style={[
            styles.feedback,
            styles[`feedback_${feedback.type}`],
            {
              opacity: feedbackAnim,
              transform: [
                {
                  scale: feedbackAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
                {
                  translateY: feedbackAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.feedbackIconCircle}>
            <Text style={styles.feedbackIcon}>
              {feedback.type === "approved" ? "✓" : feedback.type === "rejected" ? "✕" : "✦"}
            </Text>
          </View>
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </Animated.View>
      )}

      {isSidebarOpen && (
        <Pressable style={styles.backdrop} onPress={toggleSidebar} />
      )}

      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX: slideAnim }],
            paddingBottom: 24 + insets.bottom,
          },
        ]}
      >
        <Text style={styles.sidebarTitle}>Menu</Text>

        <Pressable style={styles.menuItem} onPress={handleDashboard}>
          <Text style={styles.menuText}>Dashboard</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={handleManage}>
          <Text style={styles.menuText}>Manage Colleges</Text>
        </Pressable>

        <View style={styles.sidebarFooter}>
          <Text style={styles.footerName}>SuperAdmin</Text>
          <Pressable style={styles.footerBtn} onPress={handleLogout}>
            <Text style={styles.footerBtnText}>Logout</Text>
          </Pressable>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

export default ManageColleges;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#EDF2FB" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  searchRow: { marginBottom: 12 },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    color: "#0F172A",
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  filters: { flexDirection: "row", marginBottom: 12, gap: 8, flexWrap: "wrap" },
  filterBtn: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
  activeFilter: { backgroundColor: "#1D4ED8" },
  pressedFilter: { backgroundColor: "#DBEAFE" },
  filterText: { color: "#475569", fontWeight: "600" },
  filterTextActive: { color: "#FFFFFF" },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardPressed: { backgroundColor: "#DBEAFE" },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  name: { fontWeight: "800", fontSize: 16, color: "#0F172A" },
  email: { color: "#475569" },
  desc: { marginBottom: 8, color: "#334155" },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    fontWeight: "700",
    color: "#0F172A",
    backgroundColor: "#E2E8F0",
  },
  pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
  approved: { backgroundColor: "#DCFCE7", color: "#166534" },
  rejected: { backgroundColor: "#FEE2E2", color: "#991B1B" },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: "center",
  },
  approve: { backgroundColor: "#16A34A" },
  reject: { backgroundColor: "#DC2626" },
  delete: { backgroundColor: "#1F2937" },
  btnPressed: { backgroundColor: "#DBEAFE" },
  btnText: { color: "#fff", fontWeight: "700" },
  emptyText: { textAlign: "center", marginTop: 20, color: "#475569" },
  feedback: {
    position: "absolute",
    bottom: 32,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
    backgroundColor: "#FFFFFF",
  },
  feedbackIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15,23,42,0.06)",
    marginRight: 10,
  },
  feedbackIcon: { fontSize: 16, color: "#0F172A" },
  feedbackText: { fontWeight: "700", color: "#0F172A" },
  feedback_approved: { backgroundColor: "#DCFCE7", shadowColor: "#16A34A" },
  feedback_rejected: { backgroundColor: "#FEE2E2", shadowColor: "#DC2626" },
  feedback_deleted: { backgroundColor: "#E2E8F0", shadowColor: "#1F2937" },
  hamburger: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  line: { width: 22, height: 2, backgroundColor: "#0F172A" },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sidebar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 260,
    backgroundColor: "#0B1F3A",
    paddingTop: 60,
    paddingHorizontal: 18,
    borderRightWidth: 1,
    borderColor: "#102A4C",
  },
  sidebarTitle: {
    color: "#E2E8F0",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  menuItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#102A4C",
  },
  menuText: { color: "#F8FAFC", fontSize: 16, fontWeight: "600" },
  sidebarFooter: {
    marginTop: "auto",
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: "#102A4C",
  },
  footerName: {
    color: "#E2E8F0",
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "600",
  },
  footerBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  footerBtnText: { color: "#fff", fontWeight: "700" },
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
