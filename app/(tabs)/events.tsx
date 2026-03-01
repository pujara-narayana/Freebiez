import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../lib/api-client";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { Button } from "../../components/ui/Button";

const PAGE_SIZE = 20;

export default function EventsScreen() {
  const [freeFoodOnly, setFreeFoodOnly] = useState(false);
  const [offset, setOffset] = useState(0);
  const [allEvents, setAllEvents] = useState<Record<string, unknown>[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["events", freeFoodOnly],
    queryFn: async () => {
      const res = await api.getEvents(freeFoodOnly || undefined, PAGE_SIZE, 0);
      setAllEvents(res.events as Record<string, unknown>[]);
      setOffset(PAGE_SIZE);
      return res;
    },
  });

  async function loadMore() {
    setLoadingMore(true);
    try {
      const res = await api.getEvents(freeFoodOnly || undefined, PAGE_SIZE, offset);
      setAllEvents((prev) => [...prev, ...(res.events as Record<string, unknown>[])]);
      setOffset((prev) => prev + PAGE_SIZE);
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleAddToGcal(event: Record<string, unknown>) {
    try {
      await api.addEventToGoogleCalendar({
        title: (event.title as string) ?? "Event",
        startTime: event.startTime as string,
        endTime: event.endTime as string | null,
        description: event.description as string | null,
        location: event.location as string | null,
      });
      Alert.alert("Added", "Event added to Google Calendar");
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to add to calendar");
    }
  }

  const total = data?.total ?? 0;
  const hasMore = allEvents.length < total;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 12 }}>Campus Events</Text>

        {/* Tab toggle */}
        <View style={{ flexDirection: "row", backgroundColor: "#E5E7EB", borderRadius: 8, padding: 3, alignSelf: "flex-start", marginBottom: 4 }}>
          {[{ label: "All Events", value: false }, { label: "Free Food Only", value: true }].map(({ label, value }) => (
            <TouchableOpacity
              key={label}
              onPress={() => { setFreeFoodOnly(value); setOffset(0); setAllEvents([]); }}
              style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 6, backgroundColor: freeFoodOnly === value ? "#fff" : "transparent" }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: freeFoodOnly === value ? "#111827" : "#6B7280" }}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading && allEvents.length === 0 ? (
        <LoadingSpinner fullScreen />
      ) : (
        <FlatList
          data={allEvents}
          keyExtractor={(e) => String(e.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 24 }}
          renderItem={({ item: e }) => (
            <View style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              padding: 14,
              marginBottom: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
            }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <Text style={{ fontSize: 15, fontWeight: "700", color: "#111827", flex: 1, marginRight: 8 }} numberOfLines={2}>
                  {(e.title as string) ?? "Event"}
                </Text>
                {!!(e.hasFreeFood || e.freeFood) && (
                  <Badge label="Free Food" severity="warning" />
                )}
              </View>
              {!!e.organization && (
                <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>{e.organization as string}</Text>
              )}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                {!!e.location && (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Ionicons name="location-outline" size={13} color="#9CA3AF" style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>{e.location as string}</Text>
                  </View>
                )}
                {!!e.startTime && (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Ionicons name="time-outline" size={13} color="#9CA3AF" style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>
                      {new Date(e.startTime as string).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                )}
              </View>
              {!!e.description && (
                <Text style={{ fontSize: 13, color: "#374151", marginBottom: 10 }} numberOfLines={2}>
                  {e.description as string}
                </Text>
              )}
              <TouchableOpacity
                onPress={() => handleAddToGcal(e)}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <Ionicons name="logo-google" size={14} color="#4285F4" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 12, color: "#4285F4", fontWeight: "600" }}>Add to Google Calendar</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No events found"
              subtitle={freeFoodOnly ? "No free food events right now" : "Check back soon for campus events"}
            />
          }
          ListFooterComponent={
            hasMore ? (
              <Button label={loadingMore ? "Loading…" : "Load More"} onPress={loadMore} variant="secondary" loading={loadingMore} fullWidth />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}
