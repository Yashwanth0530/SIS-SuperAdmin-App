import { useState } from "react";
import { saveToken } from "../utils/storage";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const mockSuperAdminLogin = async (email, password) => {
  // Mocked login response; replace with real API when available
  return Promise.resolve({
    data: {
      token: "mock-superadmin-token",
      name: "Super Admin",
      role: "SUPERADMIN",
      email,
    },
  });
};

const SuperAdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  const handleLogin = async () => {
  try {
    setLoading(true);

    const res = await mockSuperAdminLogin(email, password);

    await saveToken(res.data.token);

    navigation.replace("SuperAdminDashboard");
  } catch (err) {
    alert("Login failed");
  } finally {
    setLoading(false);
  }
};

  return (
    <View style={styles.container}>
      {/* Back to Home */}
      <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backText}>← Back to Home</Text>
      </Pressable>

      <View style={styles.card}>
        {/* Icon placeholder */}
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>SA</Text>
        </View>

        <Text style={styles.title}>Super Admin Login</Text>
        <Text style={styles.subtitle}>
          System-wide administration access
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="superadmin@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            style={styles.input}
          />
        </View>

        <Pressable
          style={[styles.button, loading && styles.disabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </Pressable>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Click Login to access the Super Admin Dashboard
          </Text>
        </View>
      </View>
    </View>
  );
};

export default SuperAdminLogin;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F3FF",
    justifyContent: "center",
    padding: 20,
  },
  backBtn: {
    marginBottom: 20,
  },
  backText: {
    color: "#7C3AED",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    elevation: 6,
  },
  iconCircle: {
    alignSelf: "center",
    backgroundColor: "#EDE9FE",
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  iconText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#7C3AED",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    textAlign: "center",
    color: "#6B7280",
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    padding: 12,
  },
  button: {
    backgroundColor: "#7C3AED",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  infoBox: {
    marginTop: 20,
    backgroundColor: "#F5F3FF",
    borderRadius: 10,
    padding: 12,
  },
  infoText: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 13,
  },
});
