"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedName, getLocalizedDescription, formatPrice } from "@/lib/utils";
import api from "@/lib/api";
import type { MenuItem } from "@/types";
import { HiArrowRight, HiStar, HiClock, HiUserGroup, HiSparkles, HiPhone, HiLocationMarker } from "react-icons/hi";
import { useTypewriter, useCounter, useScrollReveal } from "@/hooks/useAnimations";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Newsletter from "@/components/ui/Newsletter";
import { mockMenuItems } from "@/lib/mockData";

export default function HomePage() {
  const { t, lang } = useLanguage();
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  // Typewriter effect for Hero Title
  const heroTitleText = lang === "uz" 
    ? "Sharqona mehmondo'stlik va jahoniy lazzat" 
    : lang === "ru"  
    ? "Восточное гостеприимство и мировой вкус" 
    : "Eastern hospitality & world-class taste";
  
  const { displayed: typedTitle } = useTypewriter(heroTitleText, 40, 200);

  // Stats Intersection Observer to trigger animated counting
  const { ref: statsRef, isVisible: statsVisible } = useScrollReveal(0.1);
  const yearsExp = useCounter(5, 1500, statsVisible);
  const happyCust = useCounter(10, 1800, statsVisible); // Will display with K+
  const specDishes = useCounter(50, 2000, statsVisible);
  const dailyHours = useCounter(13, 1600, statsVisible);

  useEffect(() => {
    api.get("/menu/featured").then((r) => {
      if (r.data && r.data.length > 0) {
        setFeatured(r.data);
      } else {
        setFeatured(mockMenuItems.filter(i => i.is_featured));
      }
    }).catch(() => {
      setFeatured(mockMenuItems.filter(i => i.is_featured));
    });
  }, []);

  return (
    <>
      <Navbar />

      {/* ═══ HERO ═══ */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        {/* BG layers */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 20%, rgba(212,165,116,0.06) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, var(--card-bg) 0%, transparent 50%), var(--background)", transition: "background 0.5s ease" }} />

        {/* Decorative circles */}
        <div style={{ position: "absolute", top: "8%", right: "8%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,165,116,0.04) 0%, transparent 70%)", filter: "blur(60px)" }} className="animate-float" />
        <div style={{ position: "absolute", bottom: "15%", left: "5%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,165,116,0.03) 0%, transparent 70%)", filter: "blur(40px)" }} />

        {/* Rotating ornament */}
        <div className="animate-spin-slow" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 600, height: 600, border: "1px solid rgba(212,165,116,0.03)", borderRadius: "50%", pointerEvents: "none" }} />
        <div className="animate-spin-slow" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 500, height: 500, border: "1px solid rgba(212,165,116,0.05)", borderRadius: "50%", pointerEvents: "none", animationDirection: "reverse", animationDuration: "30s" }} />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 850, padding: "0 24px" }}>
          <div className="animate-fade-in-up stagger-1" style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 6, textTransform: "uppercase", marginBottom: 24, fontWeight: 600 }}>
            ✦ Osio Restaurant ✦
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 700, lineHeight: 1.2, marginBottom: 28,
            background: "linear-gradient(135deg, var(--foreground) 0%, var(--gold) 40%, var(--gold-light) 60%, var(--foreground) 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            minHeight: "2.4em", // Prevent layout shift during typing
          }}>
            {typedTitle}
            <span className="animate-pulse" style={{ color: "var(--gold)", fontWeight: 300 }}>|</span>
          </h1>
          <div className="gold-divider animate-fade-in-up stagger-3" />
          <p className="animate-fade-in-up stagger-3" style={{ color: "var(--text-muted)", fontSize: "clamp(1rem, 2vw, 1.15rem)", maxWidth: 580, margin: "20px auto 44px", lineHeight: 1.9 }}>
            {t("hero.subtitle")}
          </p>
          <div className="animate-fade-in-up stagger-4" style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/menu" className="btn-gold" style={{ fontSize: 15, padding: "14px 36px" }}>{t("hero.cta.menu")} <HiArrowRight /></Link>
            <Link href="/reservation" className="btn-outline" style={{ fontSize: 15, padding: "14px 36px" }}>{t("hero.cta.reserve")}</Link>
          </div>

          {/* Quick info below CTA */}
          <div className="animate-fade-in-up stagger-5" style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 48, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-deep-muted)", fontSize: 13 }}>
              <HiPhone style={{ color: "var(--gold)" }} /> +998 93 232 55 45
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-deep-muted)", fontSize: 13 }}>
              <HiClock style={{ color: "var(--gold)" }} /> {lang === "uz" ? "24/7 (24 soat)" : lang === "ru" ? "24/7 (Круглосуточно)" : "24/7 (Open 24/7)"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-deep-muted)", fontSize: 13 }}>
              <HiLocationMarker style={{ color: "var(--gold)" }} /> {lang === "uz" ? "Toshkent" : lang === "ru" ? "Ташкент" : "Tashkent"}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)" }} className="animate-float">
          <div style={{ width: 26, height: 44, border: "2px solid var(--border-color)", borderRadius: 13, display: "flex", justifyContent: "center", paddingTop: 10 }}>
            <div style={{ width: 3, height: 10, background: "linear-gradient(180deg, var(--gold), transparent)", borderRadius: 3 }} />
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section ref={statsRef} style={{ padding: "70px 24px", borderTop: "1px solid var(--border-color)", borderBottom: "1px solid var(--border-color)", background: "linear-gradient(180deg, var(--card-bg), transparent)", transition: "background 0.5s ease, border-color 0.5s ease" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, textAlign: "center" }}>
          {[
            { icon: <HiStar />, value: `${yearsExp}+`, label: { uz: "Yillik tajriba", ru: "Лет опыта", en: "Years Experience" } },
            { icon: <HiUserGroup />, value: `${happyCust}K+`, label: { uz: "Mamnun mijozlar", ru: "Довольных клиентов", en: "Happy Customers" } },
            { icon: <HiSparkles />, value: `${specDishes}+`, label: { uz: "Maxsus taomlar", ru: "Особых блюд", en: "Special Dishes" } },
            { icon: <HiClock />, value: "24/7", label: { uz: "Ish vaqti", ru: "Время работы", en: "Working Hours" } },
          ].map((stat, i) => (
            <div key={i} className="glass-light glass-hover" style={{
              padding: 32, cursor: "default",
              transform: hoveredStat === i ? "translateY(-8px)" : "translateY(0)",
            }}
              onMouseEnter={() => setHoveredStat(i)}
              onMouseLeave={() => setHoveredStat(null)}
            >
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: "var(--border-light-color)", border: "1px solid var(--border-color)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 12px", color: "var(--gold)", fontSize: 22,
                transition: "all 0.3s",
              }}>{stat.icon}</div>
              <div style={{ fontSize: 40, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "var(--foreground)", lineHeight: 1.2 }}>{stat.value}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 6, letterSpacing: 0.5 }}>{stat.label[lang]}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FEATURED MENU ═══ */}
      {featured.length > 0 && (
        <section className="section-padding" style={{ background: "linear-gradient(180deg, var(--background) 0%, var(--card-bg) 50%, var(--background) 100%)", transition: "background 0.5s ease" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <ScrollReveal>
              <div style={{ textAlign: "center", marginBottom: 60 }}>
                <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ {t("featured.subtitle")} ✦</div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, color: "var(--foreground)" }}>{t("featured.title")}</h2>
                <div className="gold-divider" />
              </div>
            </ScrollReveal>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
              {featured.slice(0, 6).map((item, index) => (
                <ScrollReveal key={item.id} delay={index * 0.1} direction="up">
                  <div className="glass glass-hover" style={{ overflow: "hidden", cursor: "pointer" }}>
                    <div style={{ height: 200, background: item.image_url ? `url(${item.image_url}) center/cover` : "linear-gradient(135deg, #1a1a2e, #16213e)", position: "relative" }}>
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 50%, rgba(10,10,10,0.5) 100%)" }} />
                      <div style={{ position: "absolute", top: 12, right: 12 }}>
                        <span className="badge badge-active" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <HiStar /> Featured
                        </span>
                      </div>
                    </div>
                    <div style={{ padding: 22 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 600, color: "var(--foreground)", marginBottom: 8 }}>{getLocalizedName(item, lang)}</h3>
                      <p style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.7, marginBottom: 14, minHeight: 40 }}>
                        {getLocalizedDescription(item, lang).slice(0, 80) || "—"}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--gold)" }}>{formatPrice(item.price)}</div>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--border-light-color)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)" }}>
                          <HiArrowRight />
                        </div>
                      </div>
                    </div>

                  </div>
                </ScrollReveal>
              ))}
            </div>

            <ScrollReveal delay={0.2}>
              <div style={{ textAlign: "center", marginTop: 48 }}>
                <Link href="/menu" className="btn-outline" style={{ fontSize: 15, padding: "14px 40px" }}>{t("hero.cta.menu")} <HiArrowRight /></Link>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* ═══ ABOUT PREVIEW ═══ */}
      <section className="section-padding">
        <div className="responsive-grid-2" style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          <ScrollReveal direction="left">
            <div>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ Osio ✦</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 20, lineHeight: 1.2 }}>
                {t("about.preview.title")}
              </h2>
              <div className="gold-divider" style={{ margin: "16px 0" }} />
              <p style={{ color: "var(--text-muted)", lineHeight: 1.9, marginBottom: 32, fontSize: 15 }}>{t("about.preview.text")}</p>
              <Link href="/about" className="btn-gold">{t("about.preview.cta")} <HiArrowRight /></Link>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <div className="glass animate-pulse-glow" style={{
              height: 420, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg, rgba(212,165,116,0.06), rgba(26,26,46,0.7))",
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: "rgba(212,165,116,0.05)", filter: "blur(30px)" }} />
              <div style={{ position: "absolute", bottom: -20, left: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(212,165,116,0.04)", filter: "blur(20px)" }} />
              <span style={{ fontSize: 100, opacity: 0.25, filter: "drop-shadow(0 0 30px rgba(212,165,116,0.2))" }}>🍽️</span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══ WHY CHOOSE US ═══ */}
      <section style={{ padding: "80px 24px", background: "linear-gradient(180deg, rgba(26,26,46,0.15), transparent)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <ScrollReveal>
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ {lang === "uz" ? "Nega aynan biz" : lang === "ru" ? "Почему мы" : "Why Us"} ✦</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Nima uchun Osio tanlaysiz?" : lang === "ru" ? "Почему выбирают Osio?" : "Why Choose Osio?"}
              </h2>
              <div className="gold-divider" />
            </div>
          </ScrollReveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {[
              { emoji: "🥘", title: { uz: "Yangi taomlar", ru: "Свежие блюда", en: "Fresh Dishes" }, desc: { uz: "Har kuni yangi mahsulotlardan tayyorlanadi", ru: "Готовится из свежих продуктов каждый день", en: "Prepared from fresh ingredients every day" } },
              { emoji: "👨‍🍳", title: { uz: "Tajribali oshpazlar", ru: "Опытные повара", en: "Expert Chefs" }, desc: { uz: "10+ yillik tajribaga ega oshpazlar", ru: "Повара с 10+ летним опытом", en: "Chefs with 10+ years of experience" } },
              { emoji: "🏠", title: { uz: "Qulay muhit", ru: "Уютная атмосфера", en: "Cozy Atmosphere" }, desc: { uz: "Oila va do'stlar uchun ideal muhit", ru: "Идеальная атмосфера для семьи и друзей", en: "Perfect atmosphere for family and friends" } },
            ].map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.15} direction="up">
                <div className="glass glass-hover" style={{ padding: 36, textAlign: "center" }}>
                  <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 4px 12px rgba(212,165,116,0.15))" }}>{item.emoji}</div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "var(--foreground)", marginBottom: 10 }}>{item.title[lang]}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7 }}>{item.desc[lang]}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="section-padding" style={{ background: "linear-gradient(180deg, var(--background), var(--card-bg), var(--background))", transition: "background 0.5s ease" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <ScrollReveal>
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ {lang === "uz" ? "Fikrlar" : lang === "ru" ? "Отзывы" : "Reviews"} ✦</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Mijozlarimiz nima deydi?" : lang === "ru" ? "Что говорят наши гости?" : "What Our Guests Say?"}
              </h2>
              <div className="gold-divider" />
            </div>
          </ScrollReveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {[
              { name: "Alisher M.", text: { uz: "Taomlar juda mazali, xizmat ko'rsatish a'lo darajada. Oilamiz bilan har hafta kelamiz!", ru: "Блюда очень вкусные, обслуживание на высшем уровне. Приходим всей семьёй каждую неделю!", en: "The food is delicious, service is excellent. We come with our family every week!" }, rating: 5 },
              { name: "Nilufar K.", text: { uz: "Tug'ilgan kunimni Osio-da nishonladim — hammasi ajoyib bo'ldi! Rahmat!", ru: "Отметила день рождения в Osio — всё было замечательно! Спасибо!", en: "Celebrated my birthday at Osio — everything was wonderful! Thank you!" }, rating: 5 },
              { name: "Sardor B.", text: { uz: "Eng yaxshi osh va kabobni shu yerda yedim. Narxlari ham qulay!", ru: "Лучший плов и шашлык я ел именно здесь. Цены тоже доступные!", en: "Best plov and kabob I've ever had. Prices are reasonable too!" }, rating: 5 },
            ].map((review, i) => (
              <ScrollReveal key={i} delay={i * 0.15} direction="up">
                <div className="glass glass-hover testimonial-card" style={{ padding: 36 }}>
                  <div style={{ display: "flex", gap: 2, marginBottom: 16 }}>
                    {Array.from({ length: review.rating }).map((_, j) => (
                      <HiStar key={j} style={{ color: "var(--gold)", fontSize: 16 }} />
                    ))}
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.8, marginBottom: 20, fontStyle: "italic" }}>
                    &ldquo;{review.text[lang]}&rdquo;
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--border-light-color)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)", fontWeight: 700, fontSize: 16 }}>
                      {review.name[0]}
                    </div>
                    <div style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>{review.name}</div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ GALLERY ═══ */}
      <section className="section-padding">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <ScrollReveal>
            <div style={{ textAlign: "center", marginBottom: 50 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ {lang === "uz" ? "Galereya" : lang === "ru" ? "Галерея" : "Gallery"} ✦</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 2.8rem)", fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Bizning muhit" : lang === "ru" ? "Наша атмосфера" : "Our Atmosphere"}
              </h2>
              <div className="gold-divider" />
            </div>
          </ScrollReveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {[
              { emoji: "🍽️", label: { uz: "Zamonaviy interer", ru: "Современный интерьер", en: "Modern Interior" }, h: 280 },
              { emoji: "🥘", label: { uz: "Mazali taomlar", ru: "Вкусные блюда", en: "Delicious Dishes" }, h: 280 },
              { emoji: "🍷", label: { uz: "Maxsus ichimliklar", ru: "Особые напитки", en: "Special Drinks" }, h: 280 },
              { emoji: "👨‍🍳", label: { uz: "Tajribali oshpazlar", ru: "Опытные повара", en: "Expert Chefs" }, h: 220 },
              { emoji: "🎵", label: { uz: "Jonli musiqa", ru: "Живая музыка", en: "Live Music" }, h: 220 },
              { emoji: "🌿", label: { uz: "Ochiq terrasa", ru: "Открытая терраса", en: "Open Terrace" }, h: 220 },
            ].map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.08} direction="scale">
                <div className="gallery-item" style={{
                  height: item.h,
                  background: `linear-gradient(${135 + i * 30}deg, rgba(212,165,116,${0.04 + i * 0.01}), var(--card-bg))`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "1px solid var(--border-color)",
                  transition: "all 0.4s",
                }}>
                  <span style={{ fontSize: 60, opacity: 0.3, filter: "drop-shadow(0 0 20px rgba(212,165,116,0.15))", transition: "all 0.4s" }}>{item.emoji}</span>
                  <div className="gallery-overlay">
                    <div style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>{item.label[lang]}</div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ NEWSLETTER (Noma style) ═══ */}
      <ScrollReveal direction="up">
        <Newsletter />
      </ScrollReveal>

      {/* ═══ RESERVATION CTA ═══ */}
      <section style={{ padding: "100px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(212,165,116,0.06) 0%, var(--background) 100%)", transition: "background 0.5s ease" }} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,165,116,0.04), transparent 70%)", filter: "blur(40px)" }} />
        
        <div style={{ position: "relative", maxWidth: 650, margin: "0 auto", textAlign: "center" }}>
          <ScrollReveal direction="up">
            <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 16, fontWeight: 600 }}>✦ {lang === "uz" ? "Band qilish" : lang === "ru" ? "Бронирование" : "Reservation"} ✦</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>
              {t("reserve.cta.title")}
            </h2>
            <div className="gold-divider" />
            <p style={{ color: "var(--text-muted)", marginBottom: 40, fontSize: 16, lineHeight: 1.8, marginTop: 16 }}>{t("reserve.cta.text")}</p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={0.15}>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/reservation" className="btn-gold" style={{ fontSize: 16, padding: "16px 44px" }}>{t("nav.reservation")} <HiArrowRight /></Link>
              <a href="tel:+998932325545" className="btn-outline" style={{ fontSize: 16, padding: "16px 44px" }}>
                <HiPhone /> {lang === "uz" ? "Qo'ng'iroq qilish" : lang === "ru" ? "Позвонить" : "Call Us"}
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
