import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Stat {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

interface StatsRowProps {
  stats: Stat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
      {stats.map((stat, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: "#fff",
            borderRadius: 12,
            padding: 12,
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <Ionicons name={stat.icon} size={22} color={stat.color} style={{ marginBottom: 4 }} />
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#111827" }}>{stat.value}</Text>
          <Text style={{ fontSize: 10, color: "#6B7280", textAlign: "center", marginTop: 2 }}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}
