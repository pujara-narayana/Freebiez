import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { api, saveToken, clearToken, setOn401Handler } from "./api-client";
import { API_BASE_URL } from "../constants/api";

interface User {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  [key: string]: unknown;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  loginWithCAS: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Handle 401s globally — clear token + redirect to login
  useEffect(() => {
    setOn401Handler(async () => {
      await clearToken();
      setUser(null);
      router.replace("/(auth)/login");
    });
  }, []);

  // On mount: try to restore session
  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem("kampus_token");
        if (token) {
          const { user: me } = await api.me();
          setUser(me as User);
        }
      } catch {
        await clearToken();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Deep link listener for CAS callback
  useEffect(() => {
    const subscription = Linking.addEventListener("url", ({ url }) => {
      handleDeepLink(url);
    });
    return () => subscription.remove();
  }, []);

  async function handleDeepLink(url: string) {
    const parsed = Linking.parse(url);
    const token = parsed.queryParams?.token as string | undefined;
    if (token) {
      await saveToken(token);
      try {
        const { user: me } = await api.me();
        setUser(me as User);
        router.replace("/(tabs)");
      } catch {
        await clearToken();
      }
    }
  }

  async function login(email: string, password: string) {
    const { token, user: u } = await api.login({ email, password });
    await saveToken(token);
    setUser(u as User);
  }

  async function register(email: string, password: string, displayName: string) {
    const { token, user: u } = await api.register({ email, password, displayName });
    await saveToken(token);
    setUser(u as User);
  }

  async function loginWithCAS() {
    const redirectUri = Linking.createURL("auth");
    const casUrl = `${API_BASE_URL}/api/auth/cas?redirectUri=${encodeURIComponent(redirectUri)}`;
    const result = await WebBrowser.openAuthSessionAsync(casUrl, redirectUri);
    if (result.type === "success" && result.url) {
      await handleDeepLink(result.url);
    }
  }

  async function logout() {
    await clearToken();
    setUser(null);
    router.replace("/(auth)/login");
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithCAS, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
