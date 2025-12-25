import { useEffect, useRef, useState } from "react";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
} from "react-native";
import { getColleges } from "../services/collegeService";
import { clearToken } from "../utils/storage";
import { useNavigation } from "@react-navigation/native";



const SuperAdminDashboard = () => {
  const [stats, setStats] = useState({
    totalColleges: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [flashCard, setFlashCard] = useState("");
  const slideAnim = useRef(new Animated.Value(-280)).current;
  const flashTimer = useRef(null);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadStatsFromColleges();
    return () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  const loadStatsFromColleges = async () => {
    try {
      const res = await getColleges();
      const list = res?.data || [];
      const approved = list.filter((c) => c.status === "APPROVED").length;
      const pending = list.filter((c) => c.status === "PENDING").length;
      const rejected = list.filter((c) => c.status === "REJECTED").length;
      const totalColleges = list.length;
      setStats({ approved, pending, rejected, totalColleges });
    } catch (err) {
      console.log("Failed to load stats", err);
    }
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

  const handleManage = () => {
    toggleSidebar();
    navigation.navigate("ManageColleges");
  };

  const flashStatus = (status) => {
    setFlashCard(status);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashCard(""), 180);
  };

  const goToFilter = (status) => {
    navigation.navigate("ManageColleges", { filter: status });
  };

  const handleDashboard = () => {
    if (isSidebarOpen) toggleSidebar();
  };



  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={toggleSidebar} style={styles.hamburger}>
          <View style={styles.line} />
          <View style={styles.line} />
          <View style={styles.line} />
        </Pressable>
        <Text style={styles.title}>Super Admin</Text>
      </View>

      <Text style={styles.subtitle}>System-wide administration</Text>

      <View style={styles.cards}>
        <Pressable
          style={[
            styles.card,
            styles.cardAccentPurple,
            flashCard === "Approved" && styles.cardFlash,
          ]}
          onPressIn={() => flashStatus("Approved")}
          onPress={() => goToFilter("Approved")}
        >
          <Text style={styles.cardLabel}>Approved</Text>
          <Text style={styles.cardValue}>{stats.approved}</Text>
        </Pressable>

        <Pressable
          style={[
            styles.card,
            styles.cardAccentBlue,
            flashCard === "Pending" && styles.cardFlash,
          ]}
          onPressIn={() => flashStatus("Pending")}
          onPress={() => goToFilter("Pending")}
        >
          <Text style={styles.cardLabel}>Pending</Text>
          <Text style={styles.cardValue}>{stats.pending}</Text>
        </Pressable>

        <Pressable
          style={[
            styles.card,
            styles.cardAccentRed,
            flashCard === "Rejected" && styles.cardFlash,
          ]}
          onPressIn={() => flashStatus("Rejected")}
          onPress={() => goToFilter("Rejected")}
        >
          <Text style={styles.cardLabel}>Rejected</Text>
          <Text style={styles.cardValue}>{stats.rejected}</Text>
        </Pressable>

        <View style={[styles.card, styles.cardAccentGray]}>
          <Text style={styles.cardLabel}>Total</Text>
          <Text style={styles.cardValue}>{stats.totalColleges}</Text>
        </View>
      </View>

      <Pressable style={styles.primaryBtn} onPress={handleManage}>
        <Text style={styles.primaryText}>Manage Colleges</Text>
      </Pressable>

      {isSidebarOpen && (
        <Pressable style={styles.backdrop} onPress={toggleSidebar} />
      )}

      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX: slideAnim }],
            paddingBottom: 24 + insets.bottom,
            paddingTop: Math.max(40, 20 + insets.top),
            top: insets.top,
            bottom: insets.bottom,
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

export default SuperAdminDashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#EDF2FB",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0F172A",
  },
  subtitle: {
    color: "#475569",
    marginBottom: 20,
  },
  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardFlash: { backgroundColor: "#DBEAFE" },
  cardLabel: {
    color: "#6B7280",
    fontSize: 14,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 6,
    color: "#0F172A",
  },
  cardAccentPurple: { shadowColor: "#7C3AED" },
  cardAccentBlue: { shadowColor: "#22D3EE" },
  cardAccentRed: { shadowColor: "#F87171" },
  cardAccentGray: { shadowColor: "#9CA3AF" },
  primaryBtn: {
    marginTop: 12,
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#1D4ED8",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 3,
  },
  primaryText: { color: "#fff", fontWeight: "700", letterSpacing: 0.5 },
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
    left: 0,
    width: 260,
    backgroundColor: "#0B1F3A",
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
});
