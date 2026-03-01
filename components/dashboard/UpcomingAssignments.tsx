import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../ui/Card";

interface Assignment {
  id: string;
  name: string | null;
  dueDate: string | null;
  courseName?: string | null;
  courseCode?: string | null;
  pointsPossible?: number | null;
}

interface UpcomingAssignmentsProps {
  assignments: Assignment[];
}

function formatDue(dateStr: string | null): string {
  if (!dateStr) return "No due date";
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "Overdue";
  if (diffDays === 0) return "Due today";
  if (diffDays === 1) return "Due tomorrow";
  return `Due in ${diffDays}d`;
}

function urgencyColor(dateStr: string | null): string {
  if (!dateStr) return "#9CA3AF";
  const d = new Date(dateStr);
  const diffDays = Math.ceil((d.getTime() - Date.now()) / 86400000);
  if (diffDays < 0) return "#DC2626";
  if (diffDays <= 1) return "#D97706";
  if (diffDays <= 3) return "#F59E0B";
  return "#6B7280";
}

export function UpcomingAssignments({ assignments }: UpcomingAssignmentsProps) {
  return (
    <Card>
      <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 12 }}>
        Upcoming Assignments
      </Text>
      {assignments.length === 0 && (
        <Text style={{ color: "#9CA3AF", fontSize: 14 }}>No upcoming assignments</Text>
      )}
      {assignments.slice(0, 5).map((a) => (
        <View key={a.id} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#1F2937" }} numberOfLines={1}>
              {a.name ?? "Untitled"}
            </Text>
            {(a.courseName || a.courseCode) && (
              <Text style={{ fontSize: 12, color: "#6B7280" }}>{a.courseCode ?? a.courseName}</Text>
            )}
          </View>
          <Text style={{ fontSize: 12, fontWeight: "600", color: urgencyColor(a.dueDate) }}>
            {formatDue(a.dueDate)}
          </Text>
        </View>
      ))}
    </Card>
  );
}
