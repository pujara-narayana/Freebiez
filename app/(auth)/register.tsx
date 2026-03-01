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
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { Button } from "../../components/ui/Button";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!displayName.trim() || !email.trim() || !password) {
      Alert.alert("Validation", "Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Validation", "Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await register(email.trim().toLowerCase(), password, displayName.trim());
      router.replace("/(tabs)");
    } catch (e: unknown) {
      Alert.alert("Registration Failed", e instanceof Error ? e.message : "Failed to register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}>
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View style={{ width: 64, height: 64, borderRadius: 16, backgroundColor: "#D00000", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800" }}>K</Text>
            </View>
            <Text style={{ fontSize: 26, fontWeight: "800", color: "#111827" }}>Create Account</Text>
            <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 4 }}>Join the Kampus community</Text>
          </View>

          <View style={{ gap: 14 }}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Display Name</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="John Husker"
                autoCapitalize="words"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, padding: 13, fontSize: 15, color: "#111827", backgroundColor: "#fff" }}
              />
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@huskers.unl.edu"
                keyboardType="email-address"
                autoCapitalize="none"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, padding: 13, fontSize: 15, color: "#111827", backgroundColor: "#fff" }}
              />
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Min. 8 characters"
                secureTextEntry
                onSubmitEditing={handleRegister}
                returnKeyType="go"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, padding: 13, fontSize: 15, color: "#111827", backgroundColor: "#fff" }}
              />
            </View>

            <Button label="Create Account" onPress={handleRegister} loading={loading} fullWidth />
          </View>

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
            <Text style={{ color: "#6B7280", fontSize: 14 }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={{ color: "#D00000", fontWeight: "700", fontSize: 14 }}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
