"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { HiHeart, HiStar, HiSparkles, HiGlobe, HiArrowRight, HiPhone } from "react-icons/hi";

export default function AboutPage() {
  const { t, lang } = useLanguage();

  const values = [
    { icon: <HiHeart />, title: { uz: "Sevgi bilan", ru: "С любовью", en: "With Love" }, desc: { uz: "Har bir taom sevgi va e'tibor bilan tayyorlanadi", ru: "Каждое блюдо готовится с любовью и вниманием", en: "Every dish is prepared with love and attention" }, color: "#ef4444" },
    { icon: <HiStar />, title: { uz: "Sifat", ru: "Качество", en: "Quality" }, desc: { uz: "Faqat eng yangi va sifatli mahsulotlar ishlatiladi", ru: "Используются только самые свежие и качественные продукты", en: "Only the freshest and highest quality ingredients" }, color: "#f59e0b" },
    { icon: <HiSparkles />, title: { uz: "Innovatsiya", ru: "Инновации", en: "Innovation" }, desc: { uz: "An'anaviy retseptlarga zamonaviy yondashuv", ru: "Современный подход к традиционным рецептам", en: "Modern approach to traditional recipes" }, color: "#8b5cf6" },
    { icon: <HiGlobe />, title: { uz: "Mehmondo'stlik", ru: "Гостеприимство", en: "Hospitality" }, desc: { uz: "Har bir mehmon bizning oilamizning bir qismi", ru: "Каждый гость — часть нашей семьи", en: "Every guest is part of our family" }, color: "#22c55e" },
  ];

  const timeline = [
    { year: "2020", title: { uz: "Tashkil topgan", ru: "Основание", en: "Founded" }, desc: { uz: "Osio Restaurant ochildi", ru: "Ресторан Osio был открыт", en: "Osio Restaurant was opened" } },
    { year: "2021", title: { uz: "Kengayish", ru: "Расширение", en: "Expansion" }, desc: { uz: "Menyu kengaytirildi va yangi oshpazlar jalb qilindi", ru: "Меню было расширено, привлечены новые повара", en: "Menu expanded and new chefs recruited" } },
    { year: "2023", title: { uz: "Tan olinish", ru: "Признание", en: "Recognition" }, desc: { uz: "Mintaqadagi eng yaxshi restoranlardan biri deb tan olindi", ru: "Признан одним из лучших ресторанов региона", en: "Recognized as one of the best restaurants in the region" } },
    { year: "2025", title: { uz: "Zamonaviy texnologiyalar", ru: "Современные технологии", en: "Modern Technology" }, desc: { uz: "Online buyurtma va bron tizimi joriy etildi", ru: "Внедрена система онлайн заказов и бронирования", en: "Online ordering and reservation system implemented" } },
  ];

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 100, minHeight: "100vh" }} className="page-enter">
        {/* Hero */}
        <section style={{ padding: "60px 24px 80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "20%", right: "10%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,165,116,0.04), transparent 70%)", filter: "blur(40px)" }} />
          <div style={{ maxWidth: 800, margin: "0 auto", position: "relative" }}>
            <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ Osio ✦</div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>{t("about.title")}</h1>
            <div className="gold-divider" />
            <p style={{ color: "var(--text-muted)", fontSize: 17, lineHeight: 1.9, marginTop: 24 }}>{t("about.text1")}</p>
          </div>
        </section>

        {/* Story */}
        <section style={{ padding: "60px 24px", background: "linear-gradient(180deg, rgba(26,26,46,0.2), transparent)" }}>
          <div className="responsive-grid-2" style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
            <div className="glass animate-pulse-glow" style={{
              height: 380, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg, rgba(212,165,116,0.06), rgba(26,26,46,0.7))",
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: -30, left: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(212,165,116,0.05)", filter: "blur(30px)" }} />
              <span style={{ fontSize: 100, opacity: 0.25, filter: "drop-shadow(0 0 30px rgba(212,165,116,0.2))" }}>🍽️</span>
            </div>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: "var(--foreground)", marginBottom: 16 }}>
                {lang === "uz" ? "Bizning maqsad" : lang === "ru" ? "Наша цель" : "Our Mission"}
              </h2>
              <div className="gold-divider" style={{ margin: "12px 0 20px" }} />
              <p style={{ color: "var(--text-muted)", lineHeight: 1.9, fontSize: 15 }}>{t("about.text2")}</p>
              <div style={{ marginTop: 28 }}>
                <Link href="/menu" className="btn-gold">{t("nav.menu")} <HiArrowRight /></Link>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="section-padding" style={{ background: "linear-gradient(180deg, transparent, rgba(26,26,46,0.15), transparent)" }}>
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>
                ✦ {lang === "uz" ? "Tarix" : lang === "ru" ? "История" : "History"} ✦
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3vw, 2.5rem)", color: "var(--foreground)" }}>
                {lang === "uz" ? "Bizning yo'limiz" : lang === "ru" ? "Наш путь" : "Our Journey"}
              </h2>
              <div className="gold-divider" />
            </div>
            <div style={{ position: "relative", paddingLeft: 40 }}>
              {/* Timeline line */}
              <div style={{ position: "absolute", left: 14, top: 8, bottom: 8, width: 2, background: "linear-gradient(180deg, var(--gold), var(--border-color))" }} />
              {timeline.map((item, i) => (
                <div key={i} style={{ marginBottom: 36, position: "relative" }}>
                  {/* Dot */}
                  <div style={{
                    position: "absolute", left: -33, top: 4, width: 14, height: 14,
                    borderRadius: "50%", background: "var(--gold)",
                    boxShadow: "0 0 12px rgba(212,165,116,0.3)",
                  }} />
                  <div className="glass-light" style={{ padding: 24, marginLeft: 8 }}>
                    <div style={{ color: "var(--gold)", fontSize: 13, fontWeight: 700, marginBottom: 6, letterSpacing: 1 }}>{item.year}</div>
                    <h3 style={{ color: "var(--foreground)", fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{item.title[lang]}</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{item.desc[lang]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="section-padding">
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3vw, 2.5rem)", color: "var(--foreground)" }}>
                {lang === "uz" ? "Bizning qadriyatlar" : lang === "ru" ? "Наши ценности" : "Our Values"}
              </h2>
              <div className="gold-divider" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
              {values.map((v, i) => (
                <div key={i} className="glass glass-hover" style={{ padding: 36, textAlign: "center" }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: 16,
                    background: `${v.color}12`, border: `1px solid ${v.color}20`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 18px", color: v.color, fontSize: 26,
                    transition: "all 0.3s",
                  }}>
                    {v.icon}
                  </div>
                  <h3 style={{ color: "var(--foreground)", fontSize: 18, fontWeight: 600, marginBottom: 10 }}>{v.title[lang]}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7 }}>{v.desc[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding: "80px 24px", textAlign: "center" }}>
          <div style={{ maxWidth: 500, margin: "0 auto" }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 3vw, 2.5rem)", color: "var(--foreground)", marginBottom: 16 }}>
              {lang === "uz" ? "Bizga tashrif buyuring!" : lang === "ru" ? "Посетите нас!" : "Visit Us!"}
            </h2>
            <p style={{ color: "var(--text-muted)", marginBottom: 32, fontSize: 15, lineHeight: 1.7 }}>
              {lang === "uz" ? "Oila va do'stlaringiz bilan unutilmas kechani o'tkazing" : lang === "ru" ? "Проведите незабываемый вечер с семьёй и друзьями" : "Spend an unforgettable evening with family and friends"}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/reservation" className="btn-gold" style={{ padding: "14px 36px" }}>{t("nav.reservation")} <HiArrowRight /></Link>
              <a href="tel:+998932325545" className="btn-outline" style={{ padding: "14px 36px" }}>
                <HiPhone /> 93-232-55-45
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
