/* ============================================
   Osio Restaurant — Auth Utility Functions
   Handles login, logout, token storage, cookies
   ============================================ */

import api from "./api";
import type { LoginCredentials, TokenResponse, User } from "@/types";

// ─── Cookie helpers (for middleware auth check) ─────
function setCookie(name: string, value: string, days: number = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Strict`;
}

// ─── Login ──────────────────────────────────
export async function login(credentials: LoginCredentials): Promise<TokenResponse> {
  const response = await api.post<TokenResponse>("/auth/login", credentials);
  const data = response.data;

  // Store tokens
  localStorage.setItem("access_token", data.access_token);
  localStorage.setItem("refresh_token", data.refresh_token);

  // Set auth cookie for middleware
  setCookie("osio_auth_token", data.access_token, 7);

  return data;
}

// ─── Demo Login (when backend is unavailable) ────
export function demoLogin(role: "admin" | "chef" | "waiter" = "admin"): User {
  const token = "osio_demo_" + Date.now() + "_" + Math.random().toString(36).slice(2);
  const user: User = {
    id: "demo-1",
    username: role,
    email: `${role}@osiorestaurant.uz`,
    is_active: true,
    role: role,
    created_at: new Date().toISOString(),
  };

  localStorage.setItem("access_token", token);
  localStorage.setItem("refresh_token", "demo_refresh_" + Date.now());
  localStorage.setItem("demo_user", JSON.stringify(user));

  // Set auth cookie for middleware
  setCookie("osio_auth_token", token, 7);

  return user;
}

// ─── Get Current User ───────────────────────
export async function getMe(): Promise<User> {
  const response = await api.get<User>("/auth/me");
  return response.data;
}

// ─── Logout ─────────────────────────────────
export function logout(): void {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("demo_user");

  // Remove auth cookie
  if (typeof document !== "undefined") {
    deleteCookie("osio_auth_token");
  }

  window.location.href = "/admin/login";
}

// ─── Check Authentication ───────────────────
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
}

// ─── Get stored token ───────────────────────
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}
