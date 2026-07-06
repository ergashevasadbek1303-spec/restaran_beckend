"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { HiHome, HiCollection, HiTag, HiCalendar, HiMail, HiLogout, HiMenu, HiX, HiExternalLink, HiCash, HiMoon, HiSun, HiUsers, HiQrcode, HiClock, HiFire, HiClipboardList } from "react-icons/hi";
import type { Language } from "@/types";

const sidebarLinks = [
  { href: "/admin", labelUz: "Boshqaruv", labelRu: "Панель", labelEn: "Dashboard", icon: <HiHome /> },
  { href: "/admin/kitchen", labelUz: "Oshxona (KDS)", labelRu: "Кухня (KDS)", labelEn: "Kitchen (KDS)", icon: <HiFire /> },
  { href: "/admin/waiter", labelUz: "Ofitsiant paneli", labelRu: "Панель официанта", labelEn: "Waiter Dashboard", icon: <HiClipboardList /> },
  { href: "/admin/menu", labelUz: "Taomlar", labelRu: "Блюда", labelEn: "Menu Items", icon: <HiCollection /> },
  { href: "/admin/categories", labelUz: "Kategoriyalar", labelRu: "Категории", labelEn: "Categories", icon: <HiTag /> },
  { href: "/admin/reservations", labelUz: "Bronlar", labelRu: "Бронирования", labelEn: "Reservations", icon: <HiCalendar /> },
  { href: "/admin/customers", labelUz: "Mijozlar (CRM)", labelRu: "Клиенты (CRM)", labelEn: "Customers (CRM)", icon: <HiUsers /> },
  { href: "/admin/qr-generator", labelUz: "QR Menu", labelRu: "QR Меню", labelEn: "QR Menu Generator", icon: <HiQrcode /> },
  { href: "/admin/shifts", labelUz: "Smenalar", labelRu: "Смены", labelEn: "Shifts & Cashier", icon: <HiClock /> },
  { href: "/admin/contacts", labelUz: "Xabarlar", labelRu: "Сообщения", labelEn: "Messages", icon: <HiMail /> },
  { href: "/admin/finance", labelUz: "Kirim-Chiqim", labelRu: "Финансы", labelEn: "Finance", icon: <HiCash /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isLoggedIn, logout } = useAuth();
  const { lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isLoggedIn && pathname !== "/admin/login") {
      router.push("/admin/login");
      return;
    }

    if (isLoggedIn && user) {
      if (user.role === "chef" && pathname !== "/admin/kitchen") {
        router.push("/admin/kitchen");
      } else if (user.role === "waiter" && pathname !== "/admin/waiter") {
        router.push("/admin/waiter");
      } else if (user.role === "admin" && (pathname === "/admin/kitchen" || pathname === "/admin/waiter")) {
        router.push("/admin");
      }
    }
  }, [loading, isLoggedIn, pathname, router, user]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Filter sidebar links based on user role
  const filteredLinks = sidebarLinks.filter((link) => {
    if (user?.role === "chef") {
      return link.href === "/admin/kitchen";
    }
    if (user?.role === "waiter") {
      return link.href === "/admin/waiter";
    }
    // Admin / superadmin (exclude kitchen and waiter dashboard)
    return link.href !== "/admin/kitchen" && link.href !== "/admin/waiter";
  });

  // Login page — no sidebar
  if (pathname === "/admin/login") return <>{children}</>;

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, background: "var(--background)" }}>
        <div style={{
          width: 48, height: 48, borderRadius: "50%",
          border: "3px solid rgba(212,165,116,0.15)",
          borderTopColor: "#d4a574",
          animation: "spin-slow 0.8s linear infinite",
        }} />
        <span style={{ color: "var(--text-muted)", fontSize: 14 }}>
          {lang === "uz" ? "Yuklanmoqda..." : lang === "ru" ? "Загрузка..." : "Loading..."}
        </span>
      </div>
    );
  }

  if (!isLoggedIn) return null;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)", zIndex: 55,
            animation: "fadeIn 0.2s ease",
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}
        style={{
          width: 260, padding: "24px 16px",
          display: "flex", flexDirection: "column",
          position: "fixed", top: 0, bottom: 0, left: 0, zIndex: 60,
          overflowY: "auto",
        }}
      >
        {/* Sidebar header */}
        <div style={{ padding: "8px 12px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: 24, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #d4a574, #e8c9a0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Osio</span>
            <span style={{ color: "var(--text-deep-muted)", fontSize: 11, marginLeft: 8 }}>Admin</span>
          </div>

          {/* Close button for mobile */}
          <button
            className="show-mobile"
            onClick={() => setSidebarOpen(false)}
            style={{
              background: "none", border: "none", color: "var(--text-muted)",
              fontSize: 22, cursor: "pointer", display: "none",
              padding: 4, borderRadius: 8,
            }}
          >
            <HiX />
          </button>
        </div>

        {/* Lang + Theme row */}
        <div style={{ display: "flex", gap: 6, padding: "0 12px", marginBottom: 24, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 2, background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)", borderRadius: 8, padding: 3, flex: 1 }}>
            {(["uz", "ru", "en"] as Language[]).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                style={{
                  padding: "4px 8px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 700,
                  background: lang === l ? "linear-gradient(135deg, #d4a574, #b28352)" : "transparent",
                  color: lang === l ? "#0a0a0a" : "var(--text-muted)",
                  textTransform: "uppercase", transition: "all 0.2s", flex: 1,
                }}>
                {l}
              </button>
            ))}
          </div>
          <button
            onClick={toggleTheme}
            title={isDark ? "Kunduzgi rejim" : "Tungi rejim"}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 34, height: 34, borderRadius: 8, border: "none", cursor: "pointer",
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
              color: isDark ? "#fbbf24" : "#6366f1",
              fontSize: 16, transition: "all 0.3s",
            }}
          >
            {isDark ? <HiSun /> : <HiMoon />}
          </button>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {filteredLinks.map((link) => {
            const active = pathname === link.href;
            const label = lang === "uz" ? link.labelUz : lang === "ru" ? link.labelRu : link.labelEn;
            return (
              <Link key={link.href} href={link.href} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, textDecoration: "none", fontSize: 14, fontWeight: 500, transition: "all 0.2s",
                background: active ? "rgba(212,165,116,0.12)" : "transparent",
                color: active ? "var(--gold)" : "var(--text-muted)",
              }}>
                <span style={{ fontSize: 18 }}>{link.icon}</span>
                {label}
                {active && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#d4a574" }} />}
              </Link>
            );
          })}
        </nav>

        <div style={{ borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`, paddingTop: 16 }}>
          <div style={{
            padding: "12px 16px", borderRadius: 10,
            background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)",
            marginBottom: 8,
          }}>
            <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
              {user?.username || "Admin"}
            </div>
            <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>
              {user?.role === "superadmin" 
                ? (lang === "uz" ? "Super Admin" : lang === "ru" ? "Супер Админ" : "Super Admin")
                : (lang === "uz" ? "Administrator" : lang === "ru" ? "Администратор" : "Administrator")}
            </div>
          </div>
          <button onClick={logout} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 16px",
            background: "none", border: "none", color: "#ef4444", cursor: "pointer",
            fontSize: 14, width: "100%", borderRadius: 8, transition: "background 0.2s",
          }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
          >
            <HiLogout /> {lang === "uz" ? "Chiqish" : lang === "ru" ? "Выйти" : "Logout"}
          </button>
          <Link href="/" style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 16px",
            color: "var(--text-muted)", textDecoration: "none", fontSize: 13, marginTop: 4,
            borderRadius: 8, transition: "all 0.2s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a574"; e.currentTarget.style.background = "rgba(212,165,116,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "none"; }}
          >
            <HiExternalLink /> {lang === "uz" ? "Saytga o'tish" : lang === "ru" ? "Перейти на сайт" : "Go to Site"}
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="admin-main-mobile" style={{ flex: 1, marginLeft: 260, padding: 32, minHeight: "100vh" }}>
        {/* Mobile top bar */}
        <div
          className="show-mobile"
          style={{
            display: "none", alignItems: "center", justifyContent: "space-between",
            marginBottom: 24, padding: "12px 16px", borderRadius: 12,
            background: "var(--card-bg)", border: "1px solid var(--border-color)",
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              background: "none", border: "none", color: "#d4a574",
              fontSize: 24, cursor: "pointer", padding: 4,
            }}
          >
            <HiMenu />
          </button>
          <span style={{
            fontSize: 18, fontFamily: "'Playfair Display', serif", fontWeight: 700,
            background: "linear-gradient(135deg, #d4a574, #e8c9a0)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            Osio Admin
          </span>
          <div style={{ width: 32 }} />
        </div>

        {children}
      </main>
    </div>
  );
}
