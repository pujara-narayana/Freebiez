import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChatMessage } from "../../lib/api-client";

interface MessageBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  isGroup?: boolean;
  onLongPress?: () => void;
}

export function MessageBubble({ message, isMine, isGroup, onLongPress }: MessageBubbleProps) {
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <View style={{ alignItems: isMine ? "flex-end" : "flex-start", marginVertical: 3, paddingHorizontal: 12 }}>
      {isGroup && !isMine && message.senderName && (
        <Text style={{ fontSize: 11, color: "#6B7280", marginBottom: 2, marginLeft: 4 }}>
          {message.senderName}
        </Text>
      )}
      <TouchableOpacity onLongPress={onLongPress} activeOpacity={0.8}>
        <View
          style={{
            backgroundColor: isMine ? "#D00000" : "#F3F4F6",
            borderRadius: 18,
            borderBottomRightRadius: isMine ? 4 : 18,
            borderBottomLeftRadius: isMine ? 18 : 4,
            paddingHorizontal: 14,
            paddingVertical: 9,
            maxWidth: 280,
          }}
        >
          <Text style={{ color: isMine ? "#fff" : "#111827", fontSize: 15 }}>{message.body}</Text>
        </View>
      </TouchableOpacity>
      <Text style={{ fontSize: 10, color: "#9CA3AF", marginTop: 2, marginHorizontal: 4 }}>{time}</Text>
    </View>
  );
}
