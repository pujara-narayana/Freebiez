import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { Button } from "../../components/ui/Button";

export default function LoginScreen() {
  const { login, loginWithCAS, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [casLoading, setCasLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert("Validation", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      router.replace("/(tabs)");
    } catch (e: unknown) {
      Alert.alert("Login Failed", e instanceof Error ? e.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  async function handleCAS() {
    setCasLoading(true);
    try {
      await loginWithCAS();
    } catch (e: unknown) {
      Alert.alert("CAS Error", e instanceof Error ? e.message : "CAS login failed");
    } finally {
      setCasLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}>
          {/* Header */}
          <View style={{ alignItems: "center", marginBottom: 40 }}>
            <View style={{ width: 64, height: 64, borderRadius: 16, backgroundColor: "#D00000", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800" }}>K</Text>
            </View>
            <Text style={{ fontSize: 28, fontWeight: "800", color: "#111827" }}>Kampus</Text>
            <Text style={{ fontSize: 15, color: "#6B7280", marginTop: 4 }}>UNL Student Productivity</Text>
          </View>

          {/* Form */}
          <View style={{ gap: 14 }}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@huskers.unl.edu"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, padding: 13, fontSize: 15, color: "#111827", backgroundColor: "#fff" }}
              />
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                autoComplete="password"
                onSubmitEditing={handleLogin}
                returnKeyType="go"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, padding: 13, fontSize: 15, color: "#111827", backgroundColor: "#fff" }}
              />
            </View>

            <Button label="Log In" onPress={handleLogin} loading={loading} fullWidth />

            <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 4 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: "#E5E7EB" }} />
              <Text style={{ marginHorizontal: 12, color: "#9CA3AF", fontSize: 13 }}>or</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: "#E5E7EB" }} />
            </View>

            <Button
              label="Login with UNL (CAS)"
              onPress={handleCAS}
              variant="secondary"
              loading={casLoading}
              fullWidth
            />
          </View>

          {/* Register link */}
          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 28 }}>
            <Text style={{ color: "#6B7280", fontSize: 14 }}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
              <Text style={{ color: "#D00000", fontWeight: "700", fontSize: 14 }}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
