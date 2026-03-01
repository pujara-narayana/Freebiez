import React from "react";
import { View, Text, SectionList, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, ChatConversation, GroupChatSummary, SessionInvite } from "../../../lib/api-client";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";
import { Button } from "../../../components/ui/Button";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ChatListScreen() {
  const qc = useQueryClient();

  const { data: convData, isLoading: convLoading, refetch: refetchConv } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => api.getChatConversations(),
  });
  const { data: groupData, refetch: refetchGroups } = useQuery({
    queryKey: ["groupChats"],
    queryFn: () => api.getGroupChats(),
  });
  const { data: inviteData, refetch: refetchInvites } = useQuery({
    queryKey: ["invites"],
    queryFn: () => api.getSessionInvites(),
  });

  const joinMutation = useMutation({
    mutationFn: (sessionId: string) => api.joinSession(sessionId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["invites"] }); qc.invalidateQueries({ queryKey: ["sessions"] }); },
  });
  const declineMutation = useMutation({
    mutationFn: (sessionId: string) => api.declineSessionInvite(sessionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invites"] }),
  });

  const conversations = convData?.conversations ?? [];
  const groupChats = groupData?.groupChats ?? [];
  const invites = inviteData?.invites ?? [];

  const sections = [
    ...(invites.length > 0 ? [{ title: "Session Invites", data: invites, type: "invite" as const }] : []),
    { title: "Direct Messages", data: conversations, type: "dm" as const },
    { title: "Group Chats", data: groupChats, type: "group" as const },
  ];

  async function onRefresh() {
    await Promise.all([refetchConv(), refetchGroups(), refetchInvites()]);
  }

  if (convLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827" }}>Messages</Text>
      </View>
      <SectionList
        sections={sections as { title: string; data: (ChatConversation | GroupChatSummary | SessionInvite)[]; type: "dm" | "group" | "invite" }[]}
        keyExtractor={(item, index) => String(index) + String((item as unknown as { id?: string; sessionId?: string }).id ?? (item as SessionInvite).sessionId)}
        refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} tintColor="#D00000" />}
        renderSectionHeader={({ section }) => (
          <View style={{ backgroundColor: "#F9FAFB", paddingHorizontal: 16, paddingVertical: 6 }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#6B7280", textTransform: "uppercase", letterSpacing: 0.5 }}>
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item, section }) => {
          if (section.type === "invite") {
            const invite = item as SessionInvite;
            return (
              <View style={{ backgroundColor: "#FEF3C7", padding: 14, borderBottomWidth: 1, borderBottomColor: "#FDE68A", marginHorizontal: 16, marginBottom: 6, borderRadius: 10 }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: "#92400E" }} numberOfLines={1}>
                  Invite: {invite.sessionTitle ?? "Study Session"}
                </Text>
                <Text style={{ fontSize: 12, color: "#B45309" }}>from {invite.creator.displayName ?? "Unknown"}</Text>
                <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                  <Button label="Accept" onPress={() => joinMutation.mutate(invite.sessionId)} style={{ flex: 1, paddingVertical: 7 }} />
                  <Button label="Decline" onPress={() => declineMutation.mutate(invite.sessionId)} variant="secondary" style={{ flex: 1, paddingVertical: 7 }} />
                </View>
              </View>
            );
          }

          if (section.type === "dm") {
            const conv = item as ChatConversation;
            return (
              <TouchableOpacity
                onPress={() => router.push(`/(tabs)/chat/${conv.id}?type=dm&otherUserId=${conv.otherUser.id}`)}
                style={{ flexDirection: "row", alignItems: "center", padding: 14, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}
              >
                <Avatar name={conv.otherUser.displayName} imageUrl={conv.otherUser.avatarUrl} size={44} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 15, fontWeight: "600", color: "#111827" }}>
                      {conv.otherUser.displayName ?? conv.otherUser.email ?? "User"}
                    </Text>
                    {conv.lastMessage && (
                      <Text style={{ fontSize: 11, color: "#9CA3AF" }}>{timeAgo(conv.lastMessage.createdAt)}</Text>
                    )}
                  </View>
                  {conv.lastMessage && (
                    <Text style={{ fontSize: 13, color: "#6B7280", marginTop: 2 }} numberOfLines={1}>
                      {conv.lastMessage.body}
                    </Text>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={16} color="#D1D5DB" style={{ marginLeft: 8 }} />
              </TouchableOpacity>
            );
          }

          // group
          const gc = item as GroupChatSummary;
          return (
            <TouchableOpacity
              onPress={() => router.push(`/(tabs)/chat/${gc.id}?type=group`)}
              style={{ flexDirection: "row", alignItems: "center", padding: 14, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="people" size={22} color="#D00000" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: "#111827" }} numberOfLines={1}>
                    {gc.name ?? gc.sessionTitle ?? "Group Chat"}
                  </Text>
                  {gc.lastMessage && (
                    <Text style={{ fontSize: 11, color: "#9CA3AF" }}>{timeAgo(gc.lastMessage.createdAt)}</Text>
                  )}
                </View>
                <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 1 }}>
                  {gc.memberCount} members • {gc.sessionStatus}
                </Text>
                {gc.lastMessage && (
                  <Text style={{ fontSize: 13, color: "#6B7280", marginTop: 1 }} numberOfLines={1}>
                    {gc.lastMessage.senderName ? `${gc.lastMessage.senderName}: ` : ""}{gc.lastMessage.body}
                  </Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={16} color="#D1D5DB" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: "center", padding: 40 }}>
            <Ionicons name="chatbubbles-outline" size={48} color="#D1D5DB" />
            <Text style={{ color: "#9CA3AF", marginTop: 12, fontSize: 15 }}>No messages yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
