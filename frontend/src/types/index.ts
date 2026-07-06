/* ============================================
   Osio Restaurant — TypeScript Type Definitions
   ============================================ */

// ─── Auth ───────────────────────────────────
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  is_active: boolean;
  role: "admin" | "superadmin" | "chef" | "waiter";
  created_at: string;
}

// ─── Category ───────────────────────────────
export interface Category {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  slug: string;
  description_uz: string | null;
  description_ru: string | null;
  description_en: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CategoryCreate {
  name_uz: string;
  name_ru: string;
  name_en: string;
  description_uz?: string;
  description_ru?: string;
  description_en?: string;
  image_url?: string;
  display_order?: number;
  is_active?: boolean;
}

// ─── Menu Item ──────────────────────────────
export interface MenuItem {
  id: number;
  category_id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  description_uz: string | null;
  description_ru: string | null;
  description_en: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface MenuItemCreate {
  category_id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  description_uz?: string;
  description_ru?: string;
  description_en?: string;
  price: number;
  is_available?: boolean;
  is_featured?: boolean;
}

// ─── Reservation ────────────────────────────
export interface Reservation {
  id: number;
  guest_name: string;
  phone: string;
  email: string | null;
  date: string;
  time: string;
  guests_count: number;
  special_requests: string | null;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
}

export interface ReservationCreate {
  guest_name: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests_count: number;
  special_requests?: string;
}

// ─── Contact ────────────────────────────────
export interface Contact {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ContactCreate {
  name: string;
  email: string;
  subject: string;
  message: string;
}

// ─── Finance (Kirim-Chiqim) ─────────────────
export interface FinanceRecord {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  description: string;
  date: string;
  month: string; // "2026-07" format
}

export interface MonthlyFinanceSummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  profit: number;
  records: FinanceRecord[];
}

export interface ForecastData {
  predictedIncome: number;
  predictedExpense: number;
  predictedVisits: number;
  confidenceLevel: number;
  incomeRange: { low: number; high: number };
  expenseRange: { low: number; high: number };
  visitsRange: { low: number; high: number };
}

// ─── Language ───────────────────────────────
export type Language = "uz" | "ru" | "en";

export interface Translations {
  [key: string]: {
    uz: string;
    ru: string;
    en: string;
  };
}
