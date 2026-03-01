import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface MessageInputProps {
  onSend: (text: string) => void;
  sending?: boolean;
}

export function MessageInput({ onSend, sending }: MessageInputProps) {
  const [text, setText] = useState("");

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  }

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
      }}
    >
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Message…"
        placeholderTextColor="#9CA3AF"
        multiline
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: "#D1D5DB",
          borderRadius: 20,
          paddingHorizontal: 14,
          paddingTop: Platform.OS === "ios" ? 10 : 8,
          paddingBottom: Platform.OS === "ios" ? 10 : 8,
          fontSize: 15,
          maxHeight: 100,
          color: "#111827",
          backgroundColor: "#F9FAFB",
        }}
        onSubmitEditing={handleSend}
        blurOnSubmit={false}
        returnKeyType="send"
      />
      <TouchableOpacity
        onPress={handleSend}
        disabled={!text.trim() || sending}
        style={{
          marginLeft: 8,
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: text.trim() ? "#D00000" : "#E5E7EB",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="send" size={18} color={text.trim() ? "#fff" : "#9CA3AF"} />
      </TouchableOpacity>
    </View>
  );
}
