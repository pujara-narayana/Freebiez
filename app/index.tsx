import { Redirect } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;

  if (user) return <Redirect href="/(tabs)" />;

  return <Redirect href="/(auth)/login" />;
}
