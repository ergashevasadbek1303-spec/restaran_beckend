"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { HiPhone, HiLocationMarker, HiClock, HiMail, HiHeart } from "react-icons/hi";
import { FaTelegram, FaInstagram, FaFacebookF } from "react-icons/fa";

export default function Footer() {
  const { t, lang } = useLanguage();

  const socialLinks = [
    { icon: <FaTelegram />, href: "https://t.me/osiorestaurant", label: "Telegram" },
    { icon: <FaInstagram />, href: "#", label: "Instagram" },
    { icon: <FaFacebookF />, href: "#", label: "Facebook" },
  ];

  return (
    <footer style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #0d0d1a 50%, #0a0a0a 100%)", borderTop: "1px solid rgba(255,255,255,0.06)", padding: "80px 24px 30px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Top CTA Bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 24,
          padding: "32px 40px", borderRadius: 20,
          background: "linear-gradient(135deg, rgba(212,165,116,0.08), rgba(26,26,46,0.6))",
          border: "1px solid rgba(212,165,116,0.12)",
          marginBottom: 60,
        }}>
          <div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#fff", marginBottom: 4 }}>
              {lang === "uz" ? "Savollaringiz bormi?" : lang === "ru" ? "Есть вопросы?" : "Have questions?"}
            </h3>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
              {lang === "uz" ? "Biz bilan bog'laning!" : lang === "ru" ? "Свяжитесь с нами!" : "Get in touch with us!"}
            </p>
          </div>
          <a href="tel:+998932325545" className="btn-gold" style={{ fontSize: 15, padding: "14px 32px" }}>
            <HiPhone /> +998 93 232 55 45
          </a>
        </div>

        {/* Main Footer Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 48, marginBottom: 48 }}>
          {/* Brand */}
          <div>
            <Link href="/" style={{ textDecoration: "none", display: "inline-block", marginBottom: 16 }}>
              <span style={{ fontSize: 36, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #d4a574, #e8c9a0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Osio
              </span>
            </Link>
            <p style={{ color: "rgba(255,255,255,0.4)", lineHeight: 1.8, fontSize: 14, marginBottom: 20 }}>
              {t("about.preview.text").slice(0, 140)}...
            </p>
            {/* Social Links */}
            <div style={{ display: "flex", gap: 10 }}>
              {socialLinks.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer"
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "rgba(255,255,255,0.5)", fontSize: 16,
                    transition: "all 0.3s", textDecoration: "none",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a574"; e.currentTarget.style.borderColor = "rgba(212,165,116,0.3)"; e.currentTarget.style.background = "rgba(212,165,116,0.08)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: "#d4a574", marginBottom: 20, fontSize: 13, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}>
              {lang === "uz" ? "Sahifalar" : lang === "ru" ? "Страницы" : "Pages"}
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { href: "/", label: t("nav.home") },
                { href: "/menu", label: t("nav.menu") },
                { href: "/reservation", label: t("nav.reservation") },
                { href: "/about", label: t("nav.about") },
                { href: "/contact", label: t("nav.contact") },
                { href: "/admin", label: t("footer.admin") },
              ].map((l) => (
                <Link key={l.href} href={l.href} style={{
                  color: "rgba(255,255,255,0.5)", textDecoration: "none", fontSize: 14, transition: "all 0.3s",
                  display: "flex", alignItems: "center", gap: 8,
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#d4a574"; e.currentTarget.style.transform = "translateX(4px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.transform = "translateX(0)"; }}
                >
                  <span style={{ width: 6, height: 1, background: "rgba(212,165,116,0.4)", display: "inline-block" }} />
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 style={{ color: "#d4a574", marginBottom: 20, fontSize: 13, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}>
              {t("nav.contact")}
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(212,165,116,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#d4a574", fontSize: 14, flexShrink: 0 }}>
                  <HiLocationMarker />
                </div>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginBottom: 2, textTransform: "uppercase", letterSpacing: 1 }}>{t("contact.address")}</div>
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>{t("footer.address")}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(212,165,116,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#d4a574", fontSize: 14, flexShrink: 0 }}>
                  <HiPhone />
                </div>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginBottom: 2, textTransform: "uppercase", letterSpacing: 1 }}>{t("contact.phone")}</div>
                  <a href="tel:+998932325545" style={{ color: "#d4a574", fontSize: 15, fontWeight: 600, textDecoration: "none" }}>+998 93 232 55 45</a>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(212,165,116,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#d4a574", fontSize: 14, flexShrink: 0 }}>
                  <HiMail />
                </div>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginBottom: 2, textTransform: "uppercase", letterSpacing: 1 }}>Email</div>
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>info@osiorestaurant.uz</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(212,165,116,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#d4a574", fontSize: 14, flexShrink: 0 }}>
                  <HiClock />
                </div>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginBottom: 2, textTransform: "uppercase", letterSpacing: 1 }}>{t("contact.hours")}</div>
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>
                    {lang === "uz" ? "24/7 (Har kuni, 24 soat)" : lang === "ru" ? "24/7 (Круглосуточно)" : "24/7 (Open 24/7)"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.04)",
          paddingTop: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}>
          <div style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>
            © {new Date().getFullYear()} Osio Restaurant. {t("footer.rights")}
          </div>
          <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
            {lang === "uz" ? "Sevgi bilan yaratildi" : lang === "ru" ? "Создано с любовью" : "Made with love"} <HiHeart style={{ color: "#d4a574", fontSize: 12 }} />
          </div>
        </div>
      </div>
    </footer>
  );
}
