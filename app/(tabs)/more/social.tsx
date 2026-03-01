import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api-client";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";

type Tab = "activity" | "connections" | "people";

const FEED_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  session_joined: "people",
  session_created: "add-circle",
  connection_made: "person-add",
  assignment_completed: "checkmark-circle",
};

export default function SocialScreen() {
  const [tab, setTab] = useState<Tab>("activity");
  const qc = useQueryClient();

  const feedQuery = useQuery({ queryKey: ["feed"], queryFn: () => api.getFeed(), enabled: tab === "activity" });
  const connectionsQuery = useQuery({ queryKey: ["connections"], queryFn: () => api.getConnections(), enabled: tab === "connections" });
  const peopleQuery = useQuery({ queryKey: ["people"], queryFn: () => api.getPeople(), enabled: tab === "people" });

  const sendRequest = useMutation({
    mutationFn: (id: string) => api.sendConnectionRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["people"] }),
    onError: (e: unknown) => Alert.alert("Error", e instanceof Error ? e.message : "Failed to send request"),
  });
  const updateConn = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "decline" }) => api.updateConnection(id, action),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["connections"] }); qc.invalidateQueries({ queryKey: ["people"] }); },
    onError: (e: unknown) => Alert.alert("Error", e instanceof Error ? e.message : "Action failed"),
  });

  const TABS: { key: Tab; label: string }[] = [
    { key: "activity", label: "Activity" },
    { key: "connections", label: "Connections" },
    { key: "people", label: "People" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827" }}>Social</Text>
        </View>

        {/* Tab Bar */}
        <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
          {TABS.map(({ key, label }) => (
            <TouchableOpacity
              key={key}
              onPress={() => setTab(key)}
              style={{ flex: 1, paddingVertical: 10, alignItems: "center", borderBottomWidth: 2, borderBottomColor: tab === key ? "#D00000" : "transparent" }}
            >
              <Text style={{ fontSize: 14, fontWeight: "600", color: tab === key ? "#D00000" : "#6B7280" }}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {tab === "activity" && (
        <FlatList
          data={(feedQuery.data?.items ?? []) as Record<string, unknown>[]}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          refreshing={feedQuery.isFetching}
          onRefresh={() => feedQuery.refetch()}
          renderItem={({ item }) => (
            <View style={{ flexDirection: "row", alignItems: "flex-start", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginRight: 10 }}>
                <Ionicons name={FEED_ICONS[item.type as string] ?? "ellipse"} size={18} color="#D00000" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, color: "#111827" }}>{item.description as string ?? item.message as string ?? "Activity"}</Text>
                <Text style={{ fontSize: 11, color: "#9CA3AF", marginTop: 3 }}>
                  {item.createdAt ? new Date(item.createdAt as string).toLocaleDateString() : ""}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={<EmptyState icon="newspaper-outline" title="No activity yet" subtitle="Activity will appear here as you use Kampus" />}
        />
      )}

      {tab === "connections" && (
        <FlatList
          data={(connectionsQuery.data?.connections ?? []) as Record<string, unknown>[]}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          refreshing={connectionsQuery.isFetching}
          onRefresh={() => connectionsQuery.refetch()}
          renderItem={({ item }) => {
            const other = item.otherUser as { id: string; displayName: string | null; email: string | null; avatarUrl: string | null } | undefined;
            const status = item.status as string;
            return (
              <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8 }}>
                <Avatar name={other?.displayName} imageUrl={other?.avatarUrl} size={42} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: "#111827" }}>
                    {other?.displayName ?? other?.email ?? "User"}
                  </Text>
                  <Text style={{ fontSize: 12, color: status === "accepted" ? "#16A34A" : "#D97706", textTransform: "capitalize" }}>{status}</Text>
                </View>
                {status === "pending" && !!item.isReceiver && (
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <Button label="Accept" onPress={() => updateConn.mutate({ id: item.id as string, action: "accept" })} style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
                    <Button label="Decline" onPress={() => updateConn.mutate({ id: item.id as string, action: "decline" })} variant="secondary" style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState icon="people-outline" title="No connections yet" subtitle="Connect with classmates in the People tab" />}
        />
      )}

      {tab === "people" && (
        <FlatList
          data={(peopleQuery.data?.people ?? []) as Record<string, unknown>[]}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          refreshing={peopleQuery.isFetching}
          onRefresh={() => peopleQuery.refetch()}
          renderItem={({ item }) => {
            const isPending = item.connectionStatus === "pending";
            const isConnected = item.connectionStatus === "accepted";
            return (
              <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8 }}>
                <Avatar name={item.displayName as string | null} size={42} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: "#111827" }}>
                    {(item.displayName as string | null) ?? (item.email as string | null) ?? "User"}
                  </Text>
                  {!!item.sharedCourses && (
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>{item.sharedCourses as number} shared courses</Text>
                  )}
                </View>
                {!isConnected && (
                  <Button
                    label={isPending ? "Pending" : "Add"}
                    onPress={() => !isPending && sendRequest.mutate(item.id as string)}
                    variant={isPending ? "secondary" : "primary"}
                    disabled={isPending}
                    style={{ paddingVertical: 7, paddingHorizontal: 14 }}
                  />
                )}
                {isConnected && <Ionicons name="checkmark-circle" size={22} color="#16A34A" />}
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState icon="person-outline" title="No classmates found" subtitle="Classmates appear here based on shared courses" />}
        />
      )}
    </SafeAreaView>
  );
}
