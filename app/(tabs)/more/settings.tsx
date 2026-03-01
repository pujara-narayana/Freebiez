import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Switch,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../lib/api-client";
import { useAuth } from "../../../lib/auth-context";
import { Button } from "../../../components/ui/Button";
import { LoadingSpinner } from "../../../components/ui/LoadingSpinner";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 12, fontWeight: "700", color: "#6B7280", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, paddingHorizontal: 16 }}>
        {title}
      </Text>
      <View style={{ backgroundColor: "#fff", borderRadius: 12, overflow: "hidden", marginHorizontal: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 }}>
        {children}
      </View>
    </View>
  );
}

function Row({ label, children, isLast }: { label: string; children: React.ReactNode; isLast?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: isLast ? 0 : 1, borderBottomColor: "#F3F4F6" }}>
      <Text style={{ fontSize: 15, color: "#111827" }}>{label}</Text>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const qc = useQueryClient();
  const [canvasToken, setCanvasToken] = useState("");
  const [syncStatus, setSyncStatus] = useState<Record<string, string>>({});

  const { data: settingsData, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings(),
  });

  const updateSettings = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });

  const sessionVisibility = settingsData?.sessionVisibility ?? "all";
  const hideFreeFoodAlerts = settingsData?.hideFreeFoodAlerts ?? false;

  async function handleSaveCanvasToken() {
    if (!canvasToken.trim()) {
      Alert.alert("Validation", "Please enter a Canvas token");
      return;
    }
    try {
      const res = await api.saveCanvasToken(canvasToken.trim());
      Alert.alert("Saved", res.message);
      setCanvasToken("");
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed to save token");
    }
  }

  async function handleSyncCanvas() {
    setSyncStatus((p) => ({ ...p, canvas: "Syncing…" }));
    try {
      const res = await api.syncCanvas();
      setSyncStatus((p) => ({ ...p, canvas: `Synced: ${res.synced.courses} courses, ${res.synced.assignments} assignments` }));
      qc.invalidateQueries({ queryKey: ["courses"] });
      qc.invalidateQueries({ queryKey: ["assignments"] });
    } catch (e: unknown) {
      setSyncStatus((p) => ({ ...p, canvas: e instanceof Error ? e.message : "Sync failed" }));
    }
  }

  async function handleSyncEvents() {
    setSyncStatus((p) => ({ ...p, events: "Syncing…" }));
    try {
      const res = await api.syncNvolveu();
      setSyncStatus((p) => ({ ...p, events: `Synced ${res.synced.events} events` }));
      qc.invalidateQueries({ queryKey: ["events"] });
    } catch (e: unknown) {
      setSyncStatus((p) => ({ ...p, events: e instanceof Error ? e.message : "Sync failed" }));
    }
  }

  async function handleConnectGoogle() {
    try {
      const { redirectUrl } = await api.getGcalAuthUrl();
      Alert.alert("Connect Google Calendar", "Open this link in a browser:\n\n" + redirectUrl, [{ text: "OK" }]);
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Failed");
    }
  }

  async function handleDisconnectGoogle() {
    Alert.alert("Disconnect", "Disconnect Google Calendar?", [
      { text: "Cancel", style: "cancel" },
      { text: "Disconnect", style: "destructive", onPress: async () => {
        try { await api.disconnectGcal(); Alert.alert("Disconnected"); }
        catch (e: unknown) { Alert.alert("Error", e instanceof Error ? e.message : "Failed"); }
      }},
    ]);
  }

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#111827" }}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingVertical: 16 }}>
        {/* Account */}
        <Section title="Account">
          <Row label="Name" isLast={false}>
            <Text style={{ color: "#6B7280" }}>{(user?.displayName as string | null) ?? "—"}</Text>
          </Row>
          <Row label="Email" isLast>
            <Text style={{ color: "#6B7280" }} numberOfLines={1}>{user?.email as string ?? "—"}</Text>
          </Row>
        </Section>

        {/* Preferences */}
        <Section title="Preferences">
          <Row label="Session Visibility" isLast={false}>
            <TouchableOpacity
              onPress={() => updateSettings.mutate({
                sessionVisibility: sessionVisibility === "all" ? "friends" : "all",
              })}
              style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#F3F4F6", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 }}
            >
              <Text style={{ fontSize: 13, color: "#374151", marginRight: 4, textTransform: "capitalize" }}>
                {sessionVisibility}
              </Text>
              <Ionicons name="chevron-down" size={13} color="#6B7280" />
            </TouchableOpacity>
          </Row>
          <Row label="Hide Free Food Alerts" isLast>
            <Switch
              value={hideFreeFoodAlerts}
              onValueChange={(v) => updateSettings.mutate({ hideFreeFoodAlerts: v })}
              trackColor={{ true: "#D00000" }}
            />
          </Row>
        </Section>

        {/* Canvas */}
        <Section title="Canvas Integration">
          <View style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}>
            <Text style={{ fontSize: 13, color: "#374151", marginBottom: 8 }}>Canvas API Token</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                value={canvasToken}
                onChangeText={setCanvasToken}
                placeholder="Paste token here…"
                secureTextEntry
                style={{ flex: 1, borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 8, padding: 10, fontSize: 14, color: "#111827", backgroundColor: "#F9FAFB" }}
              />
              <Button label="Save" onPress={handleSaveCanvasToken} style={{ paddingVertical: 10, paddingHorizontal: 14 }} />
            </View>
          </View>
          <Row label="Sync Canvas Data" isLast>
            <TouchableOpacity onPress={handleSyncCanvas} style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="sync" size={16} color="#2563EB" style={{ marginRight: 4 }} />
              <Text style={{ color: "#2563EB", fontWeight: "600", fontSize: 14 }}>Sync</Text>
            </TouchableOpacity>
          </Row>
          {syncStatus.canvas && (
            <View style={{ padding: 12, backgroundColor: "#EFF6FF" }}>
              <Text style={{ fontSize: 12, color: "#1D4ED8" }}>{syncStatus.canvas}</Text>
            </View>
          )}
        </Section>

        {/* Events Sync */}
        <Section title="Events Sync">
          <Row label="Sync Campus Events" isLast>
            <TouchableOpacity onPress={handleSyncEvents} style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="sync" size={16} color="#2563EB" style={{ marginRight: 4 }} />
              <Text style={{ color: "#2563EB", fontWeight: "600", fontSize: 14 }}>Sync</Text>
            </TouchableOpacity>
          </Row>
          {syncStatus.events && (
            <View style={{ padding: 12, backgroundColor: "#EFF6FF" }}>
              <Text style={{ fontSize: 12, color: "#1D4ED8" }}>{syncStatus.events}</Text>
            </View>
          )}
        </Section>

        {/* Google Calendar */}
        <Section title="Google Calendar">
          <Row label="Connect Google Calendar" isLast={false}>
            <TouchableOpacity onPress={handleConnectGoogle}>
              <Text style={{ color: "#2563EB", fontWeight: "600", fontSize: 14 }}>Connect</Text>
            </TouchableOpacity>
          </Row>
          <Row label="Disconnect" isLast>
            <TouchableOpacity onPress={handleDisconnectGoogle}>
              <Text style={{ color: "#DC2626", fontWeight: "600", fontSize: 14 }}>Disconnect</Text>
            </TouchableOpacity>
          </Row>
        </Section>

        {/* Schedule Sync Note */}
        <View style={{ marginHorizontal: 16, marginBottom: 20, backgroundColor: "#FFFBEB", borderRadius: 10, padding: 12, borderLeftWidth: 3, borderLeftColor: "#F59E0B" }}>
          <Text style={{ fontSize: 13, color: "#92400E" }}>
            <Text style={{ fontWeight: "700" }}>Note: </Text>
            Schedule sync from MyRed requires the Kampus browser extension on desktop.
          </Text>
        </View>

        {/* Logout */}
        <View style={{ paddingHorizontal: 16 }}>
          <Button
            label="Log Out"
            onPress={() => Alert.alert("Log Out", "Are you sure?", [
              { text: "Cancel", style: "cancel" },
              { text: "Log Out", style: "destructive", onPress: logout },
            ])}
            variant="danger"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
