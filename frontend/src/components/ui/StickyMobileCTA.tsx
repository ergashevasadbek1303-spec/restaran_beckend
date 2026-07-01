"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { usePathname } from "next/navigation";
import { HiCalendar, HiPhone } from "react-icons/hi";

/**
 * Sticky Mobile CTA — Uber Eats / DoorDash style
 * Fixed bottom bar on mobile with Book + Call buttons
 */
export default function StickyMobileCTA() {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Don't show on admin or reservation pages
  if (pathname.startsWith("/admin") || pathname === "/reservation") return null;

  return (
    <div className="show-mobile" style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 80,
      padding: "12px 16px",
      paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
      background: "rgba(10,10,10,0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(255,255,255,0.06)",
      display: "none",
      gap: 10,
      transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(100%)",
    }}>
      <Link href="/reservation" className="btn-gold" style={{
        flex: 1, justifyContent: "center", padding: "14px 16px", fontSize: 14, borderRadius: 12,
      }}>
        <HiCalendar /> {lang === "uz" ? "Bron qilish" : lang === "ru" ? "Забронировать" : "Book Now"}
      </Link>
      <a href="tel:+998932325545" style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        padding: "14px 20px", borderRadius: 12,
        background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
        color: "#d4a574", textDecoration: "none", fontSize: 14, fontWeight: 600,
      }}>
        <HiPhone />
      </a>
    </div>
  );
}
