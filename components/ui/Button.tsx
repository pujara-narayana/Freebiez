import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from "react-native";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const variants = {
  primary: { bg: "#D00000", text: "#fff" },
  secondary: { bg: "#F3F4F6", text: "#111827" },
  ghost: { bg: "transparent", text: "#D00000" },
  danger: { bg: "#DC2626", text: "#fff" },
};

export function Button({ label, onPress, variant = "primary", loading, disabled, style, fullWidth }: ButtonProps) {
  const { bg, text } = variants[variant];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bg,
          borderRadius: 8,
          paddingVertical: 12,
          paddingHorizontal: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          opacity: disabled || loading ? 0.6 : 1,
          width: fullWidth ? "100%" : undefined,
        },
        style,
      ]}
    >
      {loading && <ActivityIndicator size="small" color={text} style={{ marginRight: 6 }} />}
      <Text style={{ color: text, fontWeight: "600", fontSize: 15 }}>{label}</Text>
    </TouchableOpacity>
  );
}
