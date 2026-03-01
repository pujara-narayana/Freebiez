import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api-client";
import { useAuth } from "../../../lib/auth-context";
import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { InviteModal } from "../../../components/sessions/InviteModal";

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["session", id],
    queryFn: () => api.getSession(id!),
    enabled: !!id,
  });

  const session = data?.session as Record<string, unknown> | undefined;

  const joinMutation = useMutation({ mutationFn: () => api.joinSession(id!), onSuccess: () => { qc.invalidateQueries({ queryKey: ["sessions"] }); refetch(); } });
  const leaveMutation = useMutation({ mutationFn: () => api.leaveSession(id!), onSuccess: () => { qc.invalidateQueries({ queryKey: ["sessions"] }); refetch(); } });
  const endMutation = useMutation({ mutationFn: () => api.endSession(id!), onSuccess: () => { qc.invalidateQueries({ queryKey: ["sessions"] }); router.back(); } });

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!session) return (
    <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: "#6B7280" }}>Session not found</Text>
    </SafeAreaView>
  );

  const isCreator = session.creatorId === user?.id;
  const participants = (session.participants as Record<string, unknown>[]) ?? [];
  const myParticipant = participants.find((p) => (p.userId ?? p.id) === user?.id);
  const isJoined = !!myParticipant;
  const status = session.status as string;
  const title = (session.title as string | null) ?? "Study Session";
  const groupChatId = session.groupChatId as string | null | undefined;

  async function handleJoin() {
    setActionLoading(true);
    try { await joinMutation.mutateAsync(); }
    catch (e: unknown) { Alert.alert("Error", e instanceof Error ? e.message : "Failed to join"); }
    finally { setActionLoading(false); }
  }

  async function handleLeave() {
    Alert.alert("Leave Session", "Are you sure you want to leave this session?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave", style: "destructive",
        onPress: async () => {
          setActionLoading(true);
          try { await leaveMutation.mutateAsync(); }
          catch (e: unknown) { Alert.alert("Error", e instanceof Error ? e.message : "Failed to leave"); }
          finally { setActionLoading(false); }
        },
      },
    ]);
  }

  async function handleEnd() {
    Alert.alert("End Session", "This will end the session for everyone. Continue?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "End Session", style: "destructive",
        onPress: async () => {
          setActionLoading(true);
          try { await endMutation.mutateAsync(); }
          catch (e: unknown) { Alert.alert("Error", e instanceof Error ? e.message : "Failed to end session"); }
          finally { setActionLoading(false); }
        },
      },
    ]);
  }

  async function handleOpenGroupChat() {
    if (groupChatId) {
      router.push(`/(tabs)/chat/${groupChatId}?type=group`);
      return;
    }
    try {
      const { groupChatId: newId } = await api.createSessionGroupChat(id!);
      router.push(`/(tabs)/chat/${newId}?type=group`);
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to open group chat");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 18, fontWeight: "700", color: "#111827" }} numberOfLines={1}>{title}</Text>
        <Badge label={status} severity={status === "active" ? "success" : "default"} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Info */}
        <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 }}>
          {!!session.description && (
            <Text style={{ fontSize: 14, color: "#374151", marginBottom: 12 }}>{session.description as string}</Text>
          )}
          <View style={{ gap: 8 }}>
            {!!(session.building || session.room) && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="location-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 14, color: "#6B7280" }}>
                  {[session.building, session.room].filter(Boolean).join(", ")}
                </Text>
              </View>
            )}
            {!!session.startTime && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="time-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 14, color: "#6B7280" }}>
                  {new Date(session.startTime as string).toLocaleString()}
                </Text>
              </View>
            )}
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="people-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 14, color: "#6B7280" }}>
                {participants.length}/{(session.maxParticipants as number | null) ?? "∞"} participants
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={{ gap: 10, marginBottom: 14 }}>
          {isJoined && (
            <Button label="Open Group Chat" onPress={handleOpenGroupChat} variant="secondary" fullWidth />
          )}
          {!isCreator && status !== "ended" && (
            isJoined
              ? <Button label="Leave Session" onPress={handleLeave} variant="ghost" loading={actionLoading} fullWidth />
              : <Button label="Join Session" onPress={handleJoin} loading={actionLoading} fullWidth />
          )}
          {isCreator && (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button label="Invite" onPress={() => setShowInvite(true)} variant="secondary" style={{ flex: 1 }} />
              <Button label="End Session" onPress={handleEnd} variant="danger" loading={actionLoading} style={{ flex: 1 }} />
            </View>
          )}
        </View>

        {/* Participants */}
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 }}>Participants</Text>
        {participants.map((p) => {
          const pUser = p.user as { displayName: string | null; email: string | null; avatarUrl: string | null } | undefined;
          const name = pUser?.displayName ?? (p.displayName as string | null) ?? "User";
          const pStatus = (p.status as string) ?? "accepted";
          return (
            <View key={String(p.id ?? p.userId)} style={{
              flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8,
              shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
            }}>
              <Avatar name={name} imageUrl={pUser?.avatarUrl} size={36} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: "#111827" }}>{name}</Text>
                {(p.userId === session.creatorId || p.id === session.creatorId) && (
                  <Text style={{ fontSize: 11, color: "#D00000" }}>Creator</Text>
                )}
              </View>
              <Badge label={pStatus} severity={pStatus === "accepted" ? "success" : pStatus === "invited" ? "warning" : "default"} />
              {isCreator && p.userId !== user?.id && (
                <TouchableOpacity
                  onPress={() => Alert.alert("Remove", `Remove ${name}?`, [
                    { text: "Cancel", style: "cancel" },
                    { text: "Remove", style: "destructive", onPress: () => {} },
                  ])}
                  style={{ marginLeft: 8 }}
                >
                  <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      <InviteModal visible={showInvite} sessionId={id!} onClose={() => setShowInvite(false)} />
    </SafeAreaView>
  );
}
