import React from "react";
import { View, Text } from "react-native";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";
import { SessionInvite } from "../../lib/api-client";

interface NotificationsCardProps {
  invites: SessionInvite[];
  onAccept: (sessionId: string) => void;
  onDecline: (sessionId: string) => void;
  loading?: Record<string, boolean>;
}

export function NotificationsCard({ invites, onAccept, onDecline, loading = {} }: NotificationsCardProps) {
  if (invites.length === 0) return null;
  return (
    <Card>
      <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 12 }}>
        Session Invites
      </Text>
      {invites.map((invite) => (
        <View key={invite.sessionId} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Avatar name={invite.creator.displayName} size={32} imageUrl={invite.creator.avatarUrl} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: "600", color: "#1F2937" }} numberOfLines={1}>
                {invite.sessionTitle ?? "Study Session"}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                from {invite.creator.displayName ?? "Unknown"}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              label="Accept"
              onPress={() => onAccept(invite.sessionId)}
              loading={loading[invite.sessionId]}
              style={{ flex: 1, paddingVertical: 8 }}
            />
            <Button
              label="Decline"
              onPress={() => onDecline(invite.sessionId)}
              variant="secondary"
              loading={loading[invite.sessionId]}
              style={{ flex: 1, paddingVertical: 8 }}
            />
          </View>
        </View>
      ))}
    </Card>
  );
}
