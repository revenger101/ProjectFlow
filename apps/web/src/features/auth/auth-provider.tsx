"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, clearToken, getToken, setToken } from "@/lib/api";

export type AuthUser = { id: string; name: string; role: string };

type LoginResponse = { accessToken: string; user: AuthUser };
type MeResponse = {
  id: string;
  firstName: string;
  lastName: string;
  role: { code: string };
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  // Clears the local session. T-009 (Mohamed Ali) adds the API logout call on top of it.
  clearSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On page load: if a token exists, ask the API who the user is.
  // State is only set in the callback below, never synchronously in the effect.
  useEffect(() => {
    let cancelled = false;
    const restore: Promise<AuthUser | null> = getToken()
      ? apiFetch<MeResponse>("/auth/me")
          .then(
            (me): AuthUser => ({
              id: me.id,
              name: `${me.firstName} ${me.lastName}`,
              role: me.role.code,
            }),
          )
          .catch((): AuthUser | null => {
            clearToken();
            return null;
          })
      : Promise.resolve(null);

    void restore.then((restored) => {
      if (cancelled) return;
      setUser(restored);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }, []);

  const clearSession = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, clearSession }),
    [user, loading, login, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}