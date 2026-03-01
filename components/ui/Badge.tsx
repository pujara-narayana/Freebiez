import React from "react";
import { View, Text } from "react-native";

type Severity = "info" | "warning" | "critical" | "success" | "default";

interface BadgeProps {
  label: string;
  severity?: Severity;
}

const colors: Record<Severity, { bg: string; text: string }> = {
  info: { bg: "#EFF6FF", text: "#1D4ED8" },
  warning: { bg: "#FFFBEB", text: "#D97706" },
  critical: { bg: "#FEF2F2", text: "#DC2626" },
  success: { bg: "#F0FDF4", text: "#16A34A" },
  default: { bg: "#F3F4F6", text: "#6B7280" },
};

export function Badge({ label, severity = "default" }: BadgeProps) {
  const { bg, text } = colors[severity];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 9999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: "flex-start" }}>
      <Text style={{ color: text, fontSize: 11, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}
