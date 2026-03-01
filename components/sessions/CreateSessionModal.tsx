import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../ui/Button";
import { api } from "../../lib/api-client";
import { useQueryClient } from "@tanstack/react-query";

interface CreateSessionModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateSessionModal({ visible, onClose }: CreateSessionModalProps) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [building, setBuilding] = useState("");
  const [room, setRoom] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("10");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert("Validation", "Please enter a session title.");
      return;
    }
    setLoading(true);
    try {
      await api.createSession({
        title: title.trim(),
        description: description.trim() || null,
        building: building.trim() || null,
        room: room.trim() || null,
        maxParticipants: parseInt(maxParticipants) || 10,
      });
      await qc.invalidateQueries({ queryKey: ["sessions"] });
      onClose();
      setTitle(""); setDescription(""); setBuilding(""); setRoom(""); setMaxParticipants("10");
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>Create Session</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Title *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., CSCE 310 Exam Prep"
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 12, fontSize: 15, color: "#111827" }}
            />
          </View>
          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional description"
              multiline
              numberOfLines={3}
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 12, fontSize: 15, color: "#111827", minHeight: 80, textAlignVertical: "top" }}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Building</Text>
              <TextInput
                value={building}
                onChangeText={setBuilding}
                placeholder="e.g., Love Library"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 12, fontSize: 15, color: "#111827" }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Room</Text>
              <TextInput
                value={room}
                onChangeText={setRoom}
                placeholder="e.g., 215"
                style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 12, fontSize: 15, color: "#111827" }}
              />
            </View>
          </View>
          <View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 }}>Max Participants</Text>
            <TextInput
              value={maxParticipants}
              onChangeText={setMaxParticipants}
              keyboardType="number-pad"
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 12, fontSize: 15, color: "#111827" }}
            />
          </View>
          <Button label="Create Session" onPress={handleCreate} loading={loading} fullWidth />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
