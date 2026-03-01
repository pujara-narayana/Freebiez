import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { api } from "../../lib/api-client";

interface InviteModalProps {
  visible: boolean;
  sessionId: string;
  onClose: () => void;
}

export function InviteModal({ visible, sessionId, onClose }: InviteModalProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { data } = useQuery({
    queryKey: ["connections"],
    queryFn: () => api.getConnections(),
    enabled: visible,
  });

  const accepted = (data?.connections ?? []).filter(
    (c: Record<string, unknown>) => c.status === "accepted"
  );

  function toggleSelect(userId: string) {
    setSelected((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }

  async function handleInvite() {
    if (selected.length === 0) return;
    setLoading(true);
    try {
      await api.inviteToSession(sessionId, selected);
      setSelected([]);
      onClose();
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to invite");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>Invite Friends</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
        <FlatList
          data={accepted}
          keyExtractor={(item) => String(item.id ?? item.connectionId)}
          renderItem={({ item }) => {
            const other = item.otherUser as { id: string; displayName: string | null; email: string | null } | undefined;
            if (!other) return null;
            const isSelected = selected.includes(other.id);
            return (
              <TouchableOpacity
                onPress={() => toggleSelect(other.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: "#F3F4F6",
                  backgroundColor: isSelected ? "#FEF2F2" : "#fff",
                }}
              >
                <Avatar name={other.displayName} size={38} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: "#111827" }}>
                    {other.displayName ?? other.email ?? "User"}
                  </Text>
                  {other.email && (
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>{other.email}</Text>
                  )}
                </View>
                {isSelected && <Ionicons name="checkmark-circle" size={22} color="#D00000" />}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={{ padding: 24, alignItems: "center" }}>
              <Text style={{ color: "#9CA3AF" }}>No connections to invite</Text>
            </View>
          }
        />
        <View style={{ padding: 16 }}>
          <Button
            label={`Invite${selected.length > 0 ? ` (${selected.length})` : ""}`}
            onPress={handleInvite}
            loading={loading}
            disabled={selected.length === 0}
            fullWidth
          />
        </View>
      </View>
    </Modal>
  );
}
