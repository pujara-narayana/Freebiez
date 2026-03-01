import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export function FreeFoodBanner() {
  return (
    <TouchableOpacity
      onPress={() => router.push("/(tabs)/events")}
      style={{
        backgroundColor: "#FEF3C7",
        borderRadius: 12,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: "#F59E0B",
      }}
    >
      <Ionicons name="fast-food" size={22} color="#D97706" style={{ marginRight: 10 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "700", color: "#92400E", fontSize: 14 }}>Free food on campus today!</Text>
        <Text style={{ color: "#B45309", fontSize: 12 }}>Tap to see events with free food</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#D97706" />
    </TouchableOpacity>
  );
}
