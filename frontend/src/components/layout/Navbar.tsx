"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import type { Language } from "@/types";
import { HiOutlineMenuAlt3, HiX, HiPhone, HiSun, HiMoon, HiOutlineShoppingBag } from "react-icons/hi";
import { useCart } from "@/context/CartContext";


const langLabels: Record<Language, string> = { uz: "UZ", ru: "RU", en: "EN" };

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { setIsCartOpen, itemCount } = useCart();
  const [scrolled, setScrolled] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/menu", label: t("nav.menu") },
    { href: "/reservation", label: t("nav.reservation") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <nav
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
          background: scrolled ? "var(--nav-bg-scrolled)" : "var(--nav-bg)",
          backdropFilter: scrolled ? "blur(20px)" : "blur(8px)",
          WebkitBackdropFilter: scrolled ? "blur(20px)" : "blur(8px)",
          borderBottom: scrolled ? "1px solid var(--border-color)" : "1px solid transparent",
          transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          padding: scrolled ? "10px 0" : "16px 0",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative" }}>
              <span style={{
                fontSize: 30, fontFamily: "'Playfair Display', serif", fontWeight: 700,
                background: "linear-gradient(135deg, var(--gold), var(--gold-light), var(--gold))",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                animation: "shimmer 3s linear infinite",
              }}>
                Osio
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              <span style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: 4, textTransform: "uppercase", lineHeight: 1 }}>Restaurant</span>
              <span style={{ fontSize: 9, color: "var(--gold-dark)", letterSpacing: 2 }}>EST. 2020</span>
            </div>
          </Link>


          {/* Desktop Links */}
          <div style={{ display: "flex", alignItems: "center", gap: 20 }} className="hidden-mobile">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? "nav-link-active" : ""}`}
              >
                {link.label}
              </Link>
            ))}

            {/* Status + Phone */}
            <div className="nav-extra-info" style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {(() => {
                const hour = new Date().getHours();
                const isOpen = hour >= 10 && hour < 23;
                return (
                  <div style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "5px 12px", borderRadius: 50,
                    background: isOpen ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
                    border: `1px solid ${isOpen ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
                  }}>
                    <div className="status-dot" style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: isOpen ? "#22c55e" : "#ef4444",
                    }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: isOpen ? "#22c55e" : "#ef4444", letterSpacing: 0.5 }}>
                      {isOpen
                        ? (lang === "uz" ? "Ochiq" : lang === "ru" ? "Открыто" : "Open")
                        : (lang === "uz" ? "Yopiq" : lang === "ru" ? "Закрыто" : "Closed")}
                    </span>
                  </div>
                );
              })()}
              <a href="tel:+998932325545" style={{
                display: "flex", alignItems: "center", gap: 6,
                color: "#d4a574", textDecoration: "none", fontSize: 13, fontWeight: 600,
                padding: "6px 14px", borderRadius: 50,
                background: "rgba(212,165,116,0.08)",
                border: "1px solid rgba(212,165,116,0.15)",
                transition: "all 0.3s",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(212,165,116,0.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(212,165,116,0.08)"; }}
              >
                <HiPhone style={{ fontSize: 14 }} />
                93-232-55-45
              </a>
            </div>

            {/* Language Switcher */}
            <div style={{ display: "flex", gap: 2, background: "var(--border-light-color)", borderRadius: 10, padding: 3 }}>
              {(["uz", "ru", "en"] as Language[]).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  style={{
                    padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700,
                    background: lang === l ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "transparent",
                    color: lang === l ? "var(--background)" : "var(--text-muted)",
                    transition: "all 0.3s",
                    letterSpacing: 1,
                  }}
                >
                  {langLabels[l]}
                </button>
              ))}
            </div>

            {/* Cart Button */}
            <button onClick={() => setIsCartOpen(true)} style={{
              width: 32, height: 32, borderRadius: 10, border: "none",
              background: "var(--border-light-color)", color: "var(--gold)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", transition: "all 0.3s", fontSize: 16,
              position: "relative"
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--border-color)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--border-light-color)"; }}
              title="Cart"
            >
              <HiOutlineShoppingBag />
              {itemCount > 0 && (
                <span style={{
                  position: "absolute", top: -6, right: -6,
                  background: "#ef4444", color: "#fff",
                  fontSize: 10, fontWeight: 700,
                  width: 16, height: 16, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(239, 68, 68, 0.4)",
                  animation: "scaleIn 0.2s ease"
                }}>
                  {itemCount}
                </span>
              )}
            </button>

            {/* Theme Switcher */}
            <button onClick={toggleTheme} style={{
              width: 32, height: 32, borderRadius: 10, border: "none",
              background: "var(--border-light-color)", color: "var(--gold)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", transition: "all 0.3s", fontSize: 16
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--border-color)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--border-light-color)"; }}
              title={theme === "dark" ? "Morning Mode" : "Night Mode"}
            >
              {theme === "dark" ? <HiSun /> : <HiMoon />}
            </button>
          </div>


          {/* Mobile Cart & Toggle */}
          <div className="show-mobile" style={{ display: "none", alignItems: "center", gap: 12 }}>
            <button onClick={() => setIsCartOpen(true)} style={{
              background: "none", border: "none", color: "var(--gold)", fontSize: 24, cursor: "pointer",
              position: "relative"
            }}>
              <HiOutlineShoppingBag />
              {itemCount > 0 && (
                <span style={{
                  position: "absolute", top: -6, right: -6,
                  background: "#ef4444", color: "#fff",
                  fontSize: 9, fontWeight: 700,
                  width: 14, height: 14, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(239, 68, 68, 0.4)"
                }}>
                  {itemCount}
                </span>
              )}
            </button>
            <button onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                background: "none", border: "none", color: "#d4a574", fontSize: 28, cursor: "pointer",
                transition: "transform 0.3s",
                transform: mobileOpen ? "rotate(90deg)" : "rotate(0deg)",
              }}
            >
              {mobileOpen ? <HiX /> : <HiOutlineMenuAlt3 />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0,
          background: "var(--mobile-menu-bg)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          padding: mobileOpen ? "24px" : "0 24px",
          borderBottom: mobileOpen ? "1px solid var(--border-color)" : "none",
          display: "flex", flexDirection: "column", gap: mobileOpen ? 12 : 0,
          maxHeight: mobileOpen ? "500px" : "0",
          overflow: "hidden",
          transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          opacity: mobileOpen ? 1 : 0,
        }}>
          {navLinks.map((link, i) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
              style={{
                color: isActive(link.href) ? "var(--gold)" : "var(--foreground)",
                textDecoration: "none", fontSize: 16, padding: "12px 16px",
                borderRadius: 10,
                background: isActive(link.href) ? "var(--border-light-color)" : "transparent",
                borderLeft: isActive(link.href) ? "3px solid var(--gold)" : "3px solid transparent",
                transition: "all 0.3s",
                fontWeight: isActive(link.href) ? 600 : 400,
                transform: mobileOpen ? "translateX(0)" : "translateX(-20px)",
                transitionDelay: `${i * 0.05}s`,
              }}
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile Phone */}
          <a href="tel:+998932325545" style={{
            display: "flex", alignItems: "center", gap: 8,
            color: "var(--gold)", textDecoration: "none", fontSize: 15, fontWeight: 600,
            padding: "12px 16px",
          }}>
            <HiPhone /> +998 93 232 55 45
          </a>

          <div style={{ display: "flex", gap: 8, marginTop: 8, padding: "0 16px", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 2, background: "var(--border-light-color)", borderRadius: 10, padding: 3, flex: 1 }}>
              {(["uz", "ru", "en"] as Language[]).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  style={{
                    flex: 1, padding: "10px 0", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
                    background: lang === l ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "transparent",
                    color: lang === l ? "var(--background)" : "var(--text-muted)",
                    letterSpacing: 1,
                    transition: "all 0.3s"
                  }}
                >
                  {langLabels[l]}
                </button>
              ))}
            </div>
            
            <button onClick={toggleTheme} style={{
              width: 44, height: 44, borderRadius: 10, border: "none",
              background: "var(--border-light-color)", color: "var(--gold)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", fontSize: 18, transition: "all 0.3s"
            }}>
              {theme === "dark" ? <HiSun /> : <HiMoon />}
            </button>
          </div>
        </div>

      </nav>
    </>
  );
}
