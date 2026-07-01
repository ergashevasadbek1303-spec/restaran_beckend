"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import toast from "react-hot-toast";
import { HiMail, HiArrowRight } from "react-icons/hi";

/**
 * Newsletter Section — Noma / Eleven Madison Park style
 * Email subscription with premium design
 */
export default function Newsletter() {
  const { lang } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error(lang === "uz" ? "Email kiriting" : lang === "ru" ? "Введите email" : "Enter your email");
      return;
    }
    // Save to localStorage (simulated)
    const subs = JSON.parse(localStorage.getItem("osio_subscribers") || "[]");
    subs.push({ email, date: new Date().toISOString() });
    localStorage.setItem("osio_subscribers", JSON.stringify(subs));

    setSubscribed(true);
    setEmail("");
    toast.success(lang === "uz" ? "Obuna bo'ldingiz!" : lang === "ru" ? "Вы подписались!" : "Subscribed!");
  };

  return (
    <section style={{
      padding: "80px 24px",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* BG glow */}
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,165,116,0.04), transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

      <div style={{
        maxWidth: 600, margin: "0 auto", textAlign: "center", position: "relative",
        padding: "48px 40px",
        background: "linear-gradient(135deg, var(--card-bg), var(--background))",
        border: "1px solid var(--border-color)",
        borderRadius: 20,
        backdropFilter: "blur(16px)",
        transition: "background 0.5s ease, border-color 0.5s ease"
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: "var(--border-light-color)", border: "1px solid var(--border-color)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", color: "var(--gold)", fontSize: 24,
        }}>
          <HiMail />
        </div>

        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 10 }}>
          {lang === "uz" ? "Yangiliklardan xabardor bo'ling" : lang === "ru" ? "Будьте в курсе новостей" : "Stay Updated"}
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>
          {lang === "uz"
            ? "Maxsus takliflar, yangi taomlar va tadbirlar haqida birinchi bo'lib biling"
            : lang === "ru"
            ? "Узнавайте первыми о специальных предложениях, новых блюдах и мероприятиях"
            : "Be the first to know about special offers, new dishes and events"}
        </p>

        {subscribed ? (
          <div className="animate-scale-in" style={{
            padding: "16px 24px", borderRadius: 14,
            background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)",
            color: "#22c55e", fontSize: 15, fontWeight: 600,
          }}>
            ✓ {lang === "uz" ? "Rahmat! Obuna bo'ldingiz" : lang === "ru" ? "Спасибо! Вы подписались" : "Thank you! You're subscribed"}
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10, maxWidth: 420, margin: "0 auto" }}>
            <div style={{ flex: 1, position: "relative" }}>
              <HiMail style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-deep-muted)", fontSize: 16 }} />
              <input
                className="input-field"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={lang === "uz" ? "Email manzilingiz" : lang === "ru" ? "Ваш email" : "Your email"}
                style={{ paddingLeft: 40, borderRadius: 14 }}
              />
            </div>
            <button type="submit" className="btn-gold" style={{ borderRadius: 14, padding: "14px 24px", whiteSpace: "nowrap" }}>
              <HiArrowRight />
            </button>
          </form>
        )}

        <p style={{ color: "var(--text-deep-muted)", fontSize: 11, marginTop: 16 }}>
          {lang === "uz" ? "Spam yubormaymiz. Istalgan vaqtda bekor qilishingiz mumkin." : lang === "ru" ? "Без спама. Отписаться можно в любой момент." : "No spam. Unsubscribe anytime."}
        </p>

      </div>
    </section>
  );
}
