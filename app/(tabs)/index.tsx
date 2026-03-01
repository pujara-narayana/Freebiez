import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  RefreshControl,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../lib/api-client";
import { useAuth } from "../../lib/auth-context";
import { StatsRow } from "../../components/dashboard/StatsRow";
import { FreeFoodBanner } from "../../components/dashboard/FreeFoodBanner";
import { UpcomingAssignments } from "../../components/dashboard/UpcomingAssignments";
import { CourseGrades } from "../../components/dashboard/CourseGrades";
import { NotificationsCard } from "../../components/dashboard/NotificationsCard";
import { SessionCard } from "../../components/sessions/SessionCard";

export default function DashboardScreen() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [inviteLoading, setInviteLoading] = useState<Record<string, boolean>>({});

  const { data: calData } = useQuery({ queryKey: ["calendar"], queryFn: () => api.getCalendar() });
  const { data: assignmentsData } = useQuery({ queryKey: ["assignments"], queryFn: () => api.getUpcomingAssignments() });
  const { data: eventsData } = useQuery({ queryKey: ["events"], queryFn: () => api.getEvents(undefined, 5) });
  const { data: sessionsData } = useQuery({ queryKey: ["sessions"], queryFn: () => api.getSessions() });
  const { data: notifData } = useQuery({ queryKey: ["notifications"], queryFn: () => api.getNotifications() });
  const { data: coursesData } = useQuery({ queryKey: ["courses"], queryFn: () => api.getCourses() });
  const { data: invitesData } = useQuery({ queryKey: ["invites"], queryFn: () => api.getSessionInvites() });

  const joinMutation = useMutation({
    mutationFn: (sessionId: string) => api.joinSession(sessionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  });
  const declineMutation = useMutation({
    mutationFn: (sessionId: string) => api.declineSessionInvite(sessionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invites"] }),
  });

  async function handleAcceptInvite(sessionId: string) {
    setInviteLoading((p) => ({ ...p, [sessionId]: true }));
    try {
      await joinMutation.mutateAsync(sessionId);
      await qc.invalidateQueries({ queryKey: ["invites"] });
    } finally {
      setInviteLoading((p) => ({ ...p, [sessionId]: false }));
    }
  }

  async function handleDeclineInvite(sessionId: string) {
    setInviteLoading((p) => ({ ...p, [sessionId]: true }));
    try {
      await declineMutation.mutateAsync(sessionId);
    } finally {
      setInviteLoading((p) => ({ ...p, [sessionId]: false }));
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await qc.invalidateQueries();
    setRefreshing(false);
  }

  const assignments = (assignmentsData?.assignments ?? []) as Record<string, unknown>[];
  const events = (eventsData?.events ?? []) as Record<string, unknown>[];
  const sessions = (sessionsData?.sessions ?? []) as Record<string, unknown>[];
  const courses = (coursesData?.courses ?? []) as { id: string; name: string | null; code: string | null; term: string | null; currentGrade: string | null; currentScore: number | null }[];
  const invites = invitesData?.invites ?? [];

  // Stats
  const todayStr = new Date().toDateString();
  const todayEvents = events.filter((e) => {
    const s = e.startTime as string | null;
    return s ? new Date(s).toDateString() === todayStr : false;
  });
  const freeFoodEvents = events.filter((e) => e.hasFreeFood || e.freeFood);
  const activeSessions = sessions.filter((s) => s.status === "active");

  const stats = [
    { label: "Due Soon", value: assignments.length, icon: "document-text" as const, color: "#D00000" },
    { label: "Events Today", value: todayEvents.length, icon: "calendar" as const, color: "#2563EB" },
    { label: "Free Food", value: freeFoodEvents.length, icon: "fast-food" as const, color: "#D97706" },
    { label: "Sessions", value: activeSessions.length, icon: "people" as const, color: "#16A34A" },
  ];

  const hasFreeFoodToday = freeFoodEvents.some((e) => {
    const s = e.startTime as string | null;
    return s ? new Date(s).toDateString() === todayStr : false;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D00000" />}
      >
        {/* Header */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827" }}>
            Good {getGreeting()}, {(user?.displayName as string | null)?.split(" ")[0] ?? "Husker"} 👋
          </Text>
          <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </Text>
        </View>

        <StatsRow stats={stats} />

        {hasFreeFoodToday && <FreeFoodBanner />}

        {invites.length > 0 && (
          <NotificationsCard
            invites={invites}
            onAccept={handleAcceptInvite}
            onDecline={handleDeclineInvite}
            loading={inviteLoading}
          />
        )}

        <CourseGrades courses={courses} />

        <UpcomingAssignments
          assignments={assignments as { id: string; name: string | null; dueDate: string | null; courseName?: string | null; courseCode?: string | null }[]}
        />

        {/* Active Sessions */}
        {activeSessions.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Active Sessions</Text>
            {activeSessions.slice(0, 3).map((s) => (
              <SessionCard
                key={s.id as string}
                session={s}
                onPress={() => router.push(`/(tabs)/sessions/${s.id as string}`)}
              />
            ))}
          </View>
        )}

        {/* Upcoming Events */}
        {events.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Upcoming Events</Text>
            <FlatList
              horizontal
              data={events.slice(0, 6)}
              keyExtractor={(e) => String(e.id)}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item: e }) => (
                <View style={{
                  backgroundColor: "#fff",
                  borderRadius: 12,
                  padding: 14,
                  width: 180,
                  marginRight: 10,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 3,
                  elevation: 2,
                }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: "#111827" }} numberOfLines={2}>
                    {(e.title as string) ?? "Event"}
                  </Text>
                  {!!e.organization && (
                    <Text style={{ fontSize: 11, color: "#6B7280", marginTop: 3 }} numberOfLines={1}>
                      {e.organization as string}
                    </Text>
                  )}
                  {!!e.startTime && (
                    <Text style={{ fontSize: 11, color: "#D00000", marginTop: 4, fontWeight: "600" }}>
                      {new Date(e.startTime as string).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  )}
                </View>
              )}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
