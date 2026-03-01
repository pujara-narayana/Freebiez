import React from "react";
import { View, Text, Image } from "react-native";

interface AvatarProps {
  name: string | null | undefined;
  imageUrl?: string | null;
  size?: number;
}

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? "?";
  return ((parts[0][0] ?? "") + (parts[parts.length - 1][0] ?? "")).toUpperCase();
}

const COLORS = ["#D00000", "#1D4ED8", "#16A34A", "#D97706", "#7C3AED", "#0891B2"];

function colorForName(name: string | null | undefined): string {
  if (!name) return COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export function Avatar({ name, imageUrl, size = 40 }: AvatarProps) {
  const initials = getInitials(name);
  const bg = colorForName(name);
  const fontSize = size * 0.38;

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#fff", fontWeight: "700", fontSize }}>{initials}</Text>
    </View>
  );
}
