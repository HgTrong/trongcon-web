"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginUser, signupUser } from "@/lib/auth-api";
import type { AuthSession, LoginPayload, SignupPayload, User } from "@/lib/auth-types";
import { clearStoredAuth, getStoredAuth, setStoredAuth } from "@/lib/auth-storage";
import { fetchProfile } from "@/lib/profile-api";

type AuthContextValue = {
  session: AuthSession | null;
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  signup: (payload: SignupPayload) => Promise<AuthSession>;
  logout: () => void;
  updateUser: (user: User) => void;
  refreshProfile: () => Promise<User | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSession(getStoredAuth());
    setLoading(false);
  }, []);

  const persist = useCallback((next: AuthSession) => {
    setStoredAuth(next);
    setSession(next);
    return next;
  }, []);

  const updateUser = useCallback((user: User) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, user };
      setStoredAuth(next);
      return next;
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    const stored = getStoredAuth();
    if (!stored?.token) return null;
    try {
      const user = await fetchProfile();
      updateUser(user);
      return user;
    } catch {
      return null;
    }
  }, [updateUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await loginUser(payload);
    return persist(res);
  }, [persist]);

  const signup = useCallback(async (payload: SignupPayload) => {
    const res = await signupUser(payload);
    return persist(res);
  }, [persist]);

  const logout = useCallback(() => {
    clearStoredAuth();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      token: session?.token ?? null,
      loading,
      login,
      signup,
      logout,
      updateUser,
      refreshProfile,
    }),
    [session, loading, login, signup, logout, updateUser, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
