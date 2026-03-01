import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api-client";
import { SessionCard } from "../../../components/sessions/SessionCard";
import { CreateSessionModal } from "../../../components/sessions/CreateSessionModal";
import { EmptyState } from "../../../components/ui/EmptyState";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";

type Filter = "all" | "joined";

export default function SessionsScreen() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["sessions"],
    queryFn: () => api.getSessions(),
  });

  const sessions = (data?.sessions ?? []) as Record<string, unknown>[];
  const filtered = filter === "joined"
    ? sessions.filter((s) => s.isParticipant || s.isCreator)
    : sessions;

  async function onRefresh() {
    setRefreshing(true);
    await qc.invalidateQueries({ queryKey: ["sessions"] });
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 12 }}>Sessions</Text>

        {/* Filter Toggle */}
        <View style={{ flexDirection: "row", backgroundColor: "#E5E7EB", borderRadius: 8, padding: 3, marginBottom: 14, alignSelf: "flex-start" }}>
          {(["all", "joined"] as Filter[]).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 6,
                borderRadius: 6,
                backgroundColor: filter === f ? "#fff" : "transparent",
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: filter === f ? "#111827" : "#6B7280", textTransform: "capitalize" }}>
                {f === "all" ? "All" : "Joined"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(s) => String(s.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D00000" />}
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              onPress={() => router.push(`/(tabs)/sessions/${item.id as string}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No sessions found"
              subtitle={filter === "joined" ? "You haven't joined any sessions yet" : "Be the first to create a study session!"}
            />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => setShowCreate(true)}
        style={{
          position: "absolute",
          bottom: 24,
          right: 20,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: "#D00000",
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#D00000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      <CreateSessionModal visible={showCreate} onClose={() => setShowCreate(false)} />
    </SafeAreaView>
  );
}
