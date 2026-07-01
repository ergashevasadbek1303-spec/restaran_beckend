"use client";

import React, { useState, useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

export default function WhatsAppButton() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [pulse, setPulse] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Stop pulsing after a while
  useEffect(() => {
    const timer = setTimeout(() => setPulse(false), 10000);
    return () => clearTimeout(timer);
  }, []);

  const message = lang === "uz"
    ? "Salom! Osio Restaurant haqida ma'lumot olmoqchiman."
    : lang === "ru"
    ? "Здравствуйте! Хочу узнать информацию об Osio Restaurant."
    : "Hello! I'd like to get information about Osio Restaurant.";

  const href = `https://wa.me/998932325545?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 90,
        width: 56,
        height: 56,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #25d366, #128c7e)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 28,
        textDecoration: "none",
        boxShadow: "0 4px 20px rgba(37,211,102,0.4)",
        transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(30px) scale(0.5)",
        animation: pulse ? "whatsapp-pulse 2s infinite" : "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px) scale(1.1)";
        e.currentTarget.style.boxShadow = "0 8px 30px rgba(37,211,102,0.5)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0) scale(1)";
        e.currentTarget.style.boxShadow = "0 4px 20px rgba(37,211,102,0.4)";
      }}
    >
      <FaWhatsapp />
      {/* Tooltip */}
      <span style={{
        position: "absolute",
        right: 68,
        whiteSpace: "nowrap",
        background: "rgba(26,26,46,0.95)",
        backdropFilter: "blur(12px)",
        color: "#fff",
        padding: "8px 14px",
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 500,
        border: "1px solid rgba(255,255,255,0.1)",
        pointerEvents: "none",
        opacity: 0,
        transform: "translateX(10px)",
        transition: "all 0.3s",
      }}
        className="whatsapp-tooltip"
      >
        {lang === "uz" ? "Yozing!" : lang === "ru" ? "Напишите!" : "Chat with us!"}
      </span>
    </a>
  );
}
