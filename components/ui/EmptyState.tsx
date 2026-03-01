import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon = "albums-outline", title, subtitle }: EmptyStateProps) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 48, paddingHorizontal: 24 }}>
      <Ionicons name={icon} size={48} color="#D1D5DB" style={{ marginBottom: 12 }} />
      <Text style={{ fontSize: 16, fontWeight: "600", color: "#374151", textAlign: "center", marginBottom: 4 }}>{title}</Text>
      {subtitle && <Text style={{ fontSize: 14, color: "#9CA3AF", textAlign: "center" }}>{subtitle}</Text>}
    </View>
  );
}
