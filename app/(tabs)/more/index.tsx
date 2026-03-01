import React from "react";
import { View, Text, FlatList, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../lib/auth-context";

const MENU_ITEMS = [
  { label: "Social", icon: "people-circle" as const, color: "#2563EB", route: "/(tabs)/more/social" as const },
  { label: "Insights", icon: "bar-chart" as const, color: "#7C3AED", route: "/(tabs)/more/insights" as const },
  { label: "Settings", icon: "settings" as const, color: "#6B7280", route: "/(tabs)/more/settings" as const },
];

export default function MoreScreen() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: async () => { await logout(); } },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      {/* Profile header */}
      <View style={{ backgroundColor: "#fff", padding: 20, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "#D00000", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
          <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>
            {(user?.displayName as string | null)?.[0]?.toUpperCase() ?? "?"}
          </Text>
        </View>
        <View>
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#111827" }}>
            {(user?.displayName as string | null) ?? "Husker"}
          </Text>
          <Text style={{ fontSize: 13, color: "#6B7280" }}>{user?.email as string ?? ""}</Text>
        </View>
      </View>

      <FlatList
        data={MENU_ITEMS}
        keyExtractor={(item) => item.label}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(item.route)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#fff",
              borderRadius: 12,
              padding: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
            }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: item.color + "18", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={{ flex: 1, fontSize: 16, fontWeight: "600", color: "#111827" }}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity
            onPress={handleLogout}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FEF2F2",
              borderRadius: 12,
              padding: 16,
              marginTop: 8,
            }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
              <Ionicons name="log-out" size={22} color="#DC2626" />
            </View>
            <Text style={{ flex: 1, fontSize: 16, fontWeight: "600", color: "#DC2626" }}>Log Out</Text>
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
}
