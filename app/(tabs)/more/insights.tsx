import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, BehaviorAlert } from "../../../lib/api-client";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";

const PROFILE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  diligent: "trophy",
  procrastinator: "hourglass",
  collaborative: "people",
  solo_scholar: "book",
  balanced: "scale",
  default: "person-circle",
};

function severityToSeverity(s: BehaviorAlert["severity"]) {
  return s as "info" | "warning" | "critical";
}

function ProgressBar({ value, max = 100, color = "#D00000" }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <View style={{ height: 8, backgroundColor: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
      <View style={{ width: `${pct}%`, height: "100%", backgroundColor: color, borderRadius: 4 }} />
    </View>
  );
}

export default function InsightsScreen() {
  const profileQuery = useQuery({ queryKey: ["behaviorProfile"], queryFn: () => api.getBehaviorProfile() });
  const weeklyQuery = useQuery({ queryKey: ["weeklyInsights"], queryFn: () => api.getWeeklyInsights() });

  const profile = profileQuery.data;
  const weekly = weeklyQuery.data as Record<string, unknown> | undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827" }}>Insights</Text>
      </View>

      {profileQuery.isLoading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {/* Behavior Profile */}
          {profile && (
            <Card>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                  <Ionicons
                    name={PROFILE_ICONS[profile.profile.toLowerCase()] ?? PROFILE_ICONS.default}
                    size={26}
                    color="#D00000"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827", textTransform: "capitalize" }}>
                    {profile.profile.replace(/_/g, " ")}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#6B7280" }}>
                    {(profile.confidence * 100).toFixed(0)}% confidence
                  </Text>
                </View>
              </View>
              {profile.coaching && (
                <View style={{ backgroundColor: "#FEF2F2", borderRadius: 8, padding: 12, marginBottom: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#D00000", marginBottom: 4 }}>{profile.coaching.headline}</Text>
                  <Text style={{ fontSize: 13, color: "#374151" }}>{profile.coaching.tip}</Text>
                </View>
              )}
              <Text style={{ fontSize: 13, color: "#6B7280", fontStyle: "italic" }}>{profile.coaching?.motivation}</Text>
            </Card>
          )}

          {/* Alerts */}
          {(profile?.alerts ?? []).length > 0 && (
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Academic Alerts</Text>
              {profile!.alerts.map((alert, i) => (
                <View key={i} style={{
                  backgroundColor: "#fff",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 8,
                  borderLeftWidth: 3,
                  borderLeftColor: alert.severity === "critical" ? "#DC2626" : alert.severity === "warning" ? "#D97706" : "#2563EB",
                }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                    <Text style={{ fontSize: 13, fontWeight: "700", color: "#111827", flex: 1 }}>
                      {alert.courseName ?? alert.type.replace(/_/g, " ")}
                    </Text>
                    <Badge label={alert.severity} severity={severityToSeverity(alert.severity)} />
                  </View>
                  <Text style={{ fontSize: 13, color: "#374151" }}>{alert.message}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Stats */}
          {profile?.signals && (
            <Card>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 14 }}>Stats</Text>
              <View style={{ gap: 14 }}>
                <View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                    <Text style={{ fontSize: 13, color: "#374151", fontWeight: "600" }}>Procrastination Index</Text>
                    <Text style={{ fontSize: 13, color: "#6B7280" }}>{(profile.signals.procrastinationIndex * 100).toFixed(0)}%</Text>
                  </View>
                  <ProgressBar value={profile.signals.procrastinationIndex * 100} color="#D97706" />
                </View>
                <View style={{ flexDirection: "row", gap: 16 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>Avg Days Before Due</Text>
                    <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>{profile.signals.avgDaysBeforeDue.toFixed(1)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>Weekly Study Hours</Text>
                    <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>{profile.signals.weeklyStudyHours.toFixed(1)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>Total Sessions</Text>
                    <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>{profile.signals.totalSessions}</Text>
                  </View>
                </View>
                {profile.signals.avgCourseScore !== null && (
                  <View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                      <Text style={{ fontSize: 13, color: "#374151", fontWeight: "600" }}>Avg Course Score</Text>
                      <Text style={{ fontSize: 13, color: "#6B7280" }}>{profile.signals.avgCourseScore?.toFixed(1)}%</Text>
                    </View>
                    <ProgressBar value={profile.signals.avgCourseScore ?? 0} color="#16A34A" />
                  </View>
                )}
              </View>
            </Card>
          )}

          {/* Smart Recommendations */}
          {(profile?.recommendations ?? []).length > 0 && (
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Recommendations</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {profile!.recommendations.slice(0, 6).map((rec) => (
                  <View key={rec.id} style={{
                    backgroundColor: "#fff",
                    borderRadius: 12,
                    padding: 14,
                    width: 200,
                    marginRight: 10,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 3,
                    elevation: 2,
                  }}>
                    <Text style={{ fontSize: 13, fontWeight: "700", color: "#111827", marginBottom: 4 }} numberOfLines={2}>{rec.title}</Text>
                    <Text style={{ fontSize: 11, color: "#6B7280", marginBottom: 8 }} numberOfLines={2}>{rec.reason}</Text>
                    <Text style={{ fontSize: 11, color: "#D00000", fontWeight: "600" }}>
                      Score: {(rec.score * 100).toFixed(0)}%
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Weekly Summary */}
          {!!weekly?.summary && (
            <Card>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 8 }}>Weekly Summary</Text>
              <Text style={{ fontSize: 14, color: "#374151", lineHeight: 20 }}>{weekly.summary as string}</Text>
            </Card>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
