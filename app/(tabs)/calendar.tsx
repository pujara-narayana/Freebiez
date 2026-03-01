import React, { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Calendar } from "react-native-calendars";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../lib/api-client";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

type MarkedDates = Record<string, { dots: { key: string; color: string }[] }>;

const DOT_COLORS = {
  class: "#2563EB",
  assignment: "#D00000",
  event: "#16A34A",
  session: "#D97706",
  google: "#6B7280",
};

export default function CalendarScreen() {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [syncLoading, setSyncLoading] = useState(false);

  // Fetch ±2 month window
  const from = useMemo(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().split("T")[0];
  }, []);
  const to = useMemo(() => {
    const d = new Date(); d.setMonth(d.getMonth() + 2); return d.toISOString().split("T")[0];
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["calendar", from, to],
    queryFn: () => api.getCalendar(from, to),
  });

  // Build marked dates
  const markedDates = useMemo<MarkedDates>(() => {
    const marks: MarkedDates = {};
    function addDot(dateStr: string | null | undefined, key: string, color: string) {
      if (!dateStr) return;
      const d = dateStr.split("T")[0];
      if (!marks[d]) marks[d] = { dots: [] };
      if (!marks[d].dots.find((x) => x.key === key)) marks[d].dots.push({ key, color });
    }
    (data?.classes ?? []).forEach((c) => addDot(c.startTime as string, "class", DOT_COLORS.class));
    (data?.assignments ?? []).forEach((a) => addDot(a.dueDate as string, "assignment", DOT_COLORS.assignment));
    (data?.events ?? []).forEach((e) => addDot(e.startTime as string, "event", DOT_COLORS.event));
    (data?.studySessions ?? []).forEach((s) => addDot(s.startTime as string, "session", DOT_COLORS.session));
    (data?.googleEvents ?? []).forEach((g) => addDot(g.start, "google", DOT_COLORS.google));
    return marks;
  }, [data]);

  // Items for selected date
  const dayItems = useMemo(() => {
    const items: { id: string; type: string; title: string; time: string | null; color: string }[] = [];
    const sel = selectedDate;

    function matchDate(dateStr: string | null | undefined): boolean {
      if (!dateStr) return false;
      return dateStr.startsWith(sel);
    }

    (data?.classes ?? []).filter((c) => matchDate(c.startTime as string)).forEach((c) => {
      items.push({ id: String(c.id), type: "Class", title: String(c.courseName ?? c.courseCode ?? "Class"), time: c.startTime as string, color: DOT_COLORS.class });
    });
    (data?.assignments ?? []).filter((a) => matchDate(a.dueDate as string)).forEach((a) => {
      items.push({ id: String(a.id), type: "Assignment", title: String(a.name ?? "Assignment"), time: a.dueDate as string, color: DOT_COLORS.assignment });
    });
    (data?.events ?? []).filter((e) => matchDate(e.startTime as string)).forEach((e) => {
      items.push({ id: String(e.id), type: "Event", title: String(e.title ?? "Event"), time: e.startTime as string, color: DOT_COLORS.event });
    });
    (data?.studySessions ?? []).filter((s) => matchDate(s.startTime as string)).forEach((s) => {
      items.push({ id: String(s.id), type: "Session", title: String(s.title ?? "Study Session"), time: s.startTime as string, color: DOT_COLORS.session });
    });
    (data?.googleEvents ?? []).filter((g) => matchDate(g.start)).forEach((g) => {
      items.push({ id: g.id, type: "Google", title: g.title, time: g.start, color: DOT_COLORS.google });
    });

    items.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
    return items;
  }, [data, selectedDate]);

  async function handleSyncToGoogle() {
    setSyncLoading(true);
    try {
      const res = await api.syncCalendarToGoogle();
      Alert.alert("Synced", `Pushed ${res.synced}/${res.total} classes to Google Calendar.`);
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Sync failed");
    } finally {
      setSyncLoading(false);
    }
  }

  async function handleConnectGoogle() {
    try {
      const { redirectUrl } = await api.getGcalAuthUrl();
      Alert.alert("Connect Google Calendar", "Open this URL on desktop to connect:\n" + redirectUrl);
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to get auth URL");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 4 }}>Calendar</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <TouchableOpacity
            onPress={handleConnectGoogle}
            style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#E5E7EB" }}
          >
            <Ionicons name="logo-google" size={14} color="#4285F4" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: "#374151", fontWeight: "600" }}>Connect Google</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSyncToGoogle}
            disabled={syncLoading}
            style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#E5E7EB" }}
          >
            <Ionicons name="sync" size={14} color="#16A34A" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, color: "#374151", fontWeight: "600" }}>{syncLoading ? "Syncing…" : "Sync to Google"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <>
          <Calendar
            current={today}
            onDayPress={(day: { dateString: string }) => setSelectedDate(day.dateString)}
            markedDates={{
              ...markedDates,
              [selectedDate]: {
                ...(markedDates[selectedDate] ?? {}),
                selected: true,
                selectedColor: "#D00000",
              },
            }}
            markingType="multi-dot"
            theme={{
              todayTextColor: "#D00000",
              selectedDayBackgroundColor: "#D00000",
              arrowColor: "#D00000",
              dotColor: "#D00000",
            }}
          />

          {/* Legend */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}>
            {Object.entries(DOT_COLORS).map(([key, color]) => (
              <View key={key} style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, marginRight: 4 }} />
                <Text style={{ fontSize: 11, color: "#6B7280", textTransform: "capitalize" }}>{key}</Text>
              </View>
            ))}
          </View>

          <FlatList
            data={dayItems}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              <Text style={{ color: "#9CA3AF", textAlign: "center", paddingVertical: 24 }}>
                No events on {selectedDate}
              </Text>
            }
            renderItem={({ item }) => (
              <View style={{
                flexDirection: "row",
                alignItems: "flex-start",
                backgroundColor: "#fff",
                borderRadius: 10,
                padding: 12,
                marginBottom: 8,
                borderLeftWidth: 3,
                borderLeftColor: item.color,
              }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: "#111827" }}>{item.title}</Text>
                  <Text style={{ fontSize: 11, color: "#6B7280", marginTop: 1 }}>{item.type}</Text>
                </View>
                {item.time && (
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {new Date(item.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                )}
              </View>
            )}
          />
        </>
      )}
    </SafeAreaView>
  );
}
