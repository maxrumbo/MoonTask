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
import { clearStoredSession, getStoredToken } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/lib/constants";
import { getMeRequest, loginRequest, registerRequest } from "@/services/auth-service";
import type { AuthResponse, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<User>;
  register: (name: string, username: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function persistSession(data: AuthResponse): void {
  window.localStorage.setItem(STORAGE_KEYS.TOKEN, data.access_token);
  window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const token = getStoredToken();
      if (!token) {
        if (active) setReady(true);
        return;
      }

      const cachedRaw = window.localStorage.getItem(STORAGE_KEYS.USER);
      if (cachedRaw) {
        try {
          if (active) setUser(JSON.parse(cachedRaw) as User);
        } catch {
          clearStoredSession();
        }
      }

      try {
        const freshUser = await getMeRequest();
        if (active) {
          setUser(freshUser);
          window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(freshUser));
        }
      } catch {
        clearStoredSession();
        if (active) setUser(null);
      } finally {
        if (active) setReady(true);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const data = await loginRequest(username, password);
    persistSession(data);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name: string, username: string, password: string) => {
    const data = await registerRequest(name, username, password);
    persistSession(data);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
