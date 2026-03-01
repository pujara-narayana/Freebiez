import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "../ui/Badge";

interface SessionCardProps {
  session: Record<string, unknown>;
  onPress: () => void;
}

function formatTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "TBD";
  const d = new Date(dateStr as string);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function statusSeverity(status: string): "success" | "warning" | "default" {
  if (status === "active") return "success";
  if (status === "upcoming") return "default";
  return "default";
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  const title = (session.title as string | null) ?? "Study Session";
  const status = (session.status as string) ?? "upcoming";
  const building = session.building as string | null;
  const room = session.room as string | null;
  const startTime = session.startTime as string | null;
  const participantCount = (session.participantCount as number) ?? 0;
  const maxParticipants = (session.maxParticipants as number) ?? 0;
  const courseName = (session.courseName as string | null) ?? (session.courseCode as string | null);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: "#111827", flex: 1, marginRight: 8 }} numberOfLines={1}>
          {title}
        </Text>
        <Badge label={status} severity={statusSeverity(status)} />
      </View>
      {courseName && (
        <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>{courseName}</Text>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        {startTime && (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="time-outline" size={13} color="#9CA3AF" style={{ marginRight: 3 }} />
            <Text style={{ fontSize: 12, color: "#6B7280" }}>{formatTime(startTime)}</Text>
          </View>
        )}
        {(building || room) && (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="location-outline" size={13} color="#9CA3AF" style={{ marginRight: 3 }} />
            <Text style={{ fontSize: 12, color: "#6B7280" }}>
              {[building, room].filter(Boolean).join(", ")}
            </Text>
          </View>
        )}
        {maxParticipants > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="people-outline" size={13} color="#9CA3AF" style={{ marginRight: 3 }} />
            <Text style={{ fontSize: 12, color: "#6B7280" }}>
              {participantCount}/{maxParticipants}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
