import React from "react";
import { View, Text, ScrollView } from "react-native";

interface Course {
  id: string;
  name: string | null;
  code: string | null;
  currentGrade: string | null;
  currentScore: number | null;
}

interface CourseGradesProps {
  courses: Course[];
}

function gradeColor(score: number | null): string {
  if (score === null) return "#9CA3AF";
  if (score >= 90) return "#16A34A";
  if (score >= 80) return "#2563EB";
  if (score >= 70) return "#D97706";
  return "#DC2626";
}

export function CourseGrades({ courses }: CourseGradesProps) {
  if (courses.length === 0) return null;
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Grades</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {courses.map((c) => (
          <View
            key={c.id}
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              padding: 14,
              marginRight: 10,
              minWidth: 110,
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: "800", color: gradeColor(c.currentScore) }}>
              {c.currentGrade ?? "—"}
            </Text>
            {c.currentScore !== null && (
              <Text style={{ fontSize: 12, color: "#6B7280" }}>{c.currentScore.toFixed(1)}%</Text>
            )}
            <Text style={{ fontSize: 11, color: "#374151", fontWeight: "600", marginTop: 4, textAlign: "center" }} numberOfLines={2}>
              {c.code ?? c.name ?? "Course"}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
