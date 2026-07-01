"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { HiHome, HiCollection, HiTag, HiCalendar, HiMail, HiLogout, HiMenu, HiX, HiExternalLink } from "react-icons/hi";
import type { Language } from "@/types";

const sidebarLinks = [
  { href: "/admin", labelUz: "Boshqaruv", labelRu: "Панель", labelEn: "Dashboard", icon: <HiHome /> },
  { href: "/admin/menu", labelUz: "Taomlar", labelRu: "Блюда", labelEn: "Menu Items", icon: <HiCollection /> },
  { href: "/admin/categories", labelUz: "Kategoriyalar", labelRu: "Категории", labelEn: "Categories", icon: <HiTag /> },
  { href: "/admin/reservations", labelUz: "Bronlar", labelRu: "Бронирования", labelEn: "Reservations", icon: <HiCalendar /> },
  { href: "/admin/contacts", labelUz: "Xabarlar", labelRu: "Сообщения", labelEn: "Messages", icon: <HiMail /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isLoggedIn, logout } = useAuth();
  const { lang, setLang } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isLoggedIn && pathname !== "/admin/login") {
      router.push("/admin/login");
    }
  }, [loading, isLoggedIn, pathname, router]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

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
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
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
        }}
      >
        {/* Sidebar header */}
        <div style={{ padding: "8px 12px", marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: 24, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #d4a574, #e8c9a0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Osio</span>
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginLeft: 8 }}>Admin</span>
          </div>

          {/* Language Switcher */}
          <div style={{ display: "flex", gap: 2, background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: 3 }}>
            {(["uz", "ru", "en"] as Language[]).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                style={{
                  padding: "4px 8px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 700,
                  background: lang === l ? "linear-gradient(135deg, #d4a574, #b28352)" : "transparent",
                  color: lang === l ? "#0a0a0a" : "rgba(255,255,255,0.4)",
                  textTransform: "uppercase", transition: "all 0.2s"
                }}>
                {l}
              </button>
            ))}
          </div>

          {/* Close button for mobile */}
          <button
            className="show-mobile"
            onClick={() => setSidebarOpen(false)}
            style={{
              background: "none", border: "none", color: "rgba(255,255,255,0.4)",
              fontSize: 22, cursor: "pointer", display: "none",
              padding: 4, borderRadius: 8,
            }}
          >
            <HiX />
          </button>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {sidebarLinks.map((link) => {
            const active = pathname === link.href;
            const label = lang === "uz" ? link.labelUz : lang === "ru" ? link.labelRu : link.labelEn;
            return (
              <Link key={link.href} href={link.href} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, textDecoration: "none", fontSize: 14, fontWeight: 500, transition: "all 0.2s",
                background: active ? "rgba(212,165,116,0.12)" : "transparent",
                color: active ? "#d4a574" : "rgba(255,255,255,0.5)",
              }}>
                <span style={{ fontSize: 18 }}>{link.icon}</span>
                {label}
                {active && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#d4a574" }} />}
              </Link>
            );
          })}
        </nav>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 16 }}>
          <div style={{
            padding: "12px 16px", borderRadius: 10,
            background: "rgba(255,255,255,0.03)",
            marginBottom: 8,
          }}>
            <div style={{ color: "#fff", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
              {user?.username || "Admin"}
            </div>
            <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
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
            color: "rgba(255,255,255,0.4)", textDecoration: "none", fontSize: 13, marginTop: 4,
            borderRadius: 8, transition: "all 0.2s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a574"; e.currentTarget.style.background = "rgba(212,165,116,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.4)"; e.currentTarget.style.background = "none"; }}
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
            background: "rgba(26,26,46,0.6)", border: "1px solid rgba(255,255,255,0.06)",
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
