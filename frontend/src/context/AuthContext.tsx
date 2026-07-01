"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { User } from "@/types";
import { getMe, logout as logoutFn, isAuthenticated } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isLoggedIn: boolean;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isLoggedIn: false,
  refreshUser: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!isAuthenticated()) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Check for demo user first
    if (typeof window !== "undefined") {
      const demoUser = localStorage.getItem("demo_user");
      if (demoUser) {
        try {
          setUser(JSON.parse(demoUser));
          setLoading(false);
          return;
        } catch {
          localStorage.removeItem("demo_user");
        }
      }
    }

    try {
      const userData = await getMe();
      setUser(userData);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("demo_user");
    // Clear cookie for middleware
    if (typeof document !== "undefined") {
      document.cookie = "osio_auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Strict";
    }
    logoutFn();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isLoggedIn: !!user, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
