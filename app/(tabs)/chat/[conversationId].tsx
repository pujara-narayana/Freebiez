import React, { useState, useRef, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api, ChatMessage } from "../../../lib/api-client";
import { useAuth } from "../../../lib/auth-context";
import { MessageBubble } from "../../../components/chat/MessageBubble";
import { MessageInput } from "../../../components/chat/MessageInput";
import { Avatar } from "../../../components/ui/Avatar";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";

export default function ConversationScreen() {
  const { conversationId, type, otherUserId } = useLocalSearchParams<{
    conversationId: string;
    type: "dm" | "group";
    otherUserId?: string;
  }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  const isDM = type === "dm";

  // DM query
  const dmQuery = useQuery({
    queryKey: ["chat", "dm", otherUserId],
    queryFn: () => api.getChatWithUser(otherUserId!),
    enabled: isDM && !!otherUserId,
    refetchInterval: 5000,
  });

  // Group query
  const groupQuery = useQuery({
    queryKey: ["chat", "group", conversationId],
    queryFn: () => api.getGroupChat(conversationId!),
    enabled: !isDM && !!conversationId,
    refetchInterval: 5000,
  });

  const messages: ChatMessage[] = isDM
    ? (dmQuery.data?.messages ?? [])
    : (groupQuery.data?.messages ?? []);

  const reversed = [...messages].reverse();

  const otherUser = isDM ? dmQuery.data?.conversation.otherUser : null;
  const groupChatName = !isDM
    ? (groupQuery.data?.groupChat.name ?? groupQuery.data?.groupChat.sessionTitle ?? "Group Chat")
    : null;

  const deleteMutation = useMutation({
    mutationFn: (msgId: string) => api.deleteChatMessage(msgId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat"] });
    },
  });

  async function handleSend(text: string) {
    setSending(true);
    try {
      if (isDM) {
        const convId = dmQuery.data?.conversation.id ?? conversationId;
        await api.sendChatMessage(convId, text);
        await qc.invalidateQueries({ queryKey: ["chat", "dm", otherUserId] });
      } else {
        await api.sendGroupChatMessage(conversationId!, text);
        await qc.invalidateQueries({ queryKey: ["chat", "group", conversationId] });
      }
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  function handleLongPress(msg: ChatMessage) {
    if (msg.senderId !== user?.id) return;
    Alert.alert("Delete Message", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteMutation.mutate(msg.id) },
    ]);
  }

  const isLoading = isDM ? dmQuery.isLoading : groupQuery.isLoading;
  const headerName = isDM
    ? (otherUser?.displayName ?? otherUser?.email ?? "Chat")
    : groupChatName ?? "Group Chat";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", padding: 12, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        {isDM
          ? <Avatar name={otherUser?.displayName} imageUrl={otherUser?.avatarUrl} size={36} />
          : <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="people" size={18} color="#D00000" />
            </View>
        }
        <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: "#111827", marginLeft: 10 }} numberOfLines={1}>
          {headerName}
        </Text>
      </View>

      {isLoading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <FlatList
          ref={listRef}
          data={reversed}
          keyExtractor={(m) => m.id}
          inverted
          contentContainerStyle={{ paddingVertical: 12 }}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isMine={item.senderId === user?.id}
              isGroup={!isDM}
              onLongPress={() => handleLongPress(item)}
            />
          )}
          ListEmptyComponent={
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
              <Text style={{ color: "#9CA3AF" }}>No messages yet. Say hello!</Text>
            </View>
          }
        />
      )}

      <MessageInput onSend={handleSend} sending={sending} />
    </SafeAreaView>
  );
}
