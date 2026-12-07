"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/client";
import { tokenStore } from "@/lib/auth/tokenStore";

export type Role = "Admin" | "League" | "Club" | "RefereeManager" | "Staff";

export interface CurrentUser {
  userId: string;
  email: string;
  displayName: string;
  role: Role;
  clubId: string | null;
  refereeId: string | null;
  mustChangePassword: boolean;
}

interface LoginResult {
  ok: boolean;
  error?: string;
  role?: Role;
  mfaRequired?: boolean;
  challengeToken?: string;
  mfaEnrollmentRequired?: boolean;
}

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHomePath(role: string): string {
  switch (role) {
    case "Admin":
      return "/admin/dashboard";
    case "League":
      return "/league/dashboard";
    case "Club":
      return "/club/dashboard";
    case "RefereeManager":
      return "/referee-manager/dashboard";
    case "Staff":
      return "/staff/dashboard";
    default:
      return "/account/login";
  }
}

interface MeResponse {
  userId: string;
  email: string;
  displayName: string;
  role: Role;
  clubId: string | null;
  refereeId: string | null;
  mustChangePassword: boolean;
}

type LoginResponse =
  | { mfaRequired: true; challengeToken: string }
  | { accessToken: string; accessTokenExpiresAt: string; refreshToken: string; role: Role; mustChangePassword: boolean; mfaEnrollmentRequired: boolean };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadMe = useCallback(async (): Promise<MeResponse | null> => {
    try {
      const me = await apiFetch<MeResponse>("/api/auth/me");
      setUser(me);
      return me;
    } catch {
      tokenStore.clear();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (tokenStore.getRefreshToken()) {
        await loadMe();
      }
      setLoading(false);
    })();
  }, [loadMe]);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      try {
        const res = await apiFetch<LoginResponse>("/api/auth/login", {
          method: "POST",
          body: { email, password },
          auth: false,
        });
        if ("challengeToken" in res) {
          return { ok: true, mfaRequired: true, challengeToken: res.challengeToken };
        }
        tokenStore.setTokens(res.accessToken, res.accessTokenExpiresAt, res.refreshToken);
        const me = await loadMe();
        if (!me) {
          return { ok: false, error: "Signed in, but could not load your profile." };
        }
        return { ok: true, role: me.role, mfaEnrollmentRequired: res.mfaEnrollmentRequired };
      } catch (err) {
        if (err instanceof ApiError) {
          return { ok: false, error: err.message };
        }
        return { ok: false, error: "Could not reach the server. Check your connection and try again." };
      }
    },
    [loadMe],
  );

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    if (refreshToken) {
      try {
        // Revoke server-side while the access token is still attached; tokens are
        // cleared client-side regardless of whether this call succeeds.
        await apiFetch("/api/auth/logout", { method: "POST", body: { refreshToken } });
      } catch {
        // best-effort
      }
    }
    tokenStore.clear();
    setUser(null);
    router.push("/account/login");
  }, [router]);

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
