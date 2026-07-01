"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiX, HiSparkles } from "react-icons/hi";

/**
 * Promo Ticker Banner — McDonald's / KFC style
 * Scrolling promotional banner at the very top of the page
 */
export default function PromoBanner() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if already dismissed this session
    if (typeof window !== "undefined") {
      const d = sessionStorage.getItem("osio_promo_dismissed");
      if (d) setDismissed(true);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem("osio_promo_dismissed", "true");
    setTimeout(() => setDismissed(true), 400);
  };

  if (dismissed) return null;

  const promos = {
    uz: "🎉 Maxsus taklif! Oilaviy kechki ovqatga 15% chegirma — faqat shu hafta!",
    ru: "🎉 Спецпредложение! Скидка 15% на семейный ужин — только на этой неделе!",
    en: "🎉 Special offer! 15% off family dinner — this week only!",
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 110,
      background: "linear-gradient(90deg, #b8834a, #d4a574, #e8c9a0, #d4a574, #b8834a)",
      backgroundSize: "200% auto",
      animation: "promo-shimmer 4s linear infinite",
      padding: "8px 48px 8px 16px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      transition: "all 0.4s ease",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(-100%)",
      overflow: "hidden",
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        animation: "promo-scroll 20s linear infinite",
        whiteSpace: "nowrap",
      }}>
        <HiSparkles style={{ color: "#0a0a0a", fontSize: 14, flexShrink: 0 }} />
        <span style={{ color: "#0a0a0a", fontSize: 13, fontWeight: 600, letterSpacing: 0.3 }}>
          {promos[lang]}
        </span>
        <span style={{ color: "rgba(10,10,10,0.4)", margin: "0 24px" }}>✦</span>
        <span style={{ color: "#0a0a0a", fontSize: 13, fontWeight: 600, letterSpacing: 0.3 }}>
          {promos[lang]}
        </span>
      </div>

      <button onClick={dismiss} style={{
        position: "absolute",
        right: 12,
        background: "rgba(10,10,10,0.15)",
        border: "none",
        color: "#0a0a0a",
        cursor: "pointer",
        width: 24,
        height: 24,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 14,
        transition: "background 0.2s",
      }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(10,10,10,0.3)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(10,10,10,0.15)")}
      >
        <HiX />
      </button>
    </div>
  );
}
