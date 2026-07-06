"use client";

import React, { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { HiLocationMarker, HiPhone, HiClock, HiMail, HiPaperAirplane, HiCheckCircle } from "react-icons/hi";
import { FaTelegram, FaInstagram } from "react-icons/fa";

export default function ContactPage() {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/contacts/", form);
      setSuccess(true);
      toast.success(t("contact.success"));
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  const contactInfo = [
    {
      icon: <HiLocationMarker />, label: t("contact.address"), value: t("footer.address"),
      color: "#3b82f6",
    },
    {
      icon: <HiPhone />, label: t("contact.phone"), value: "+998 93 232 55 45",
      color: "#22c55e", href: "tel:+998932325545",
    },
    {
      icon: <HiMail />, label: "Email", value: "info@osiorestaurant.uz",
      color: "#f59e0b", href: "mailto:info@osiorestaurant.uz",
    },
    {
      icon: <HiClock />, label: t("contact.hours"), 
      value: lang === "uz" ? "24/7 (Har kuni, 24 soat)" : lang === "ru" ? "24/7 (Круглосуточно)" : "24/7 (Open 24/7)",
      color: "#8b5cf6",
    },
  ];

  const socialLinks = [
    { icon: <FaTelegram style={{ fontSize: 20 }} />, label: "Telegram", href: "https://t.me/osiorestaurant", desc: "@osiorestaurant" },
    { icon: <FaInstagram style={{ fontSize: 20 }} />, label: "Instagram", href: "#", desc: "@osio.restaurant" },
  ];

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 100, minHeight: "100vh" }} className="page-enter">
        <section className="section-padding" style={{ paddingTop: 40 }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ Osio ✦</div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 8 }}>{t("contact.title")}</h1>
              <div className="gold-divider" />
              <p style={{ color: "var(--text-muted)", fontSize: 15, marginTop: 16, maxWidth: 500, margin: "16px auto 0" }}>
                {lang === "uz" ? "Biz bilan bog'laning — har doim yordam berishga tayyormiz" : lang === "ru" ? "Свяжитесь с нами — мы всегда рады помочь" : "Get in touch with us — we're always happy to help"}
              </p>
            </div>

            <div className="responsive-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
              {/* Contact Info + Social */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {contactInfo.map((info, i) => (
                  <div key={i} className="glass-light glass-hover" style={{ padding: 24, display: "flex", alignItems: "center", gap: 16, cursor: info.href ? "pointer" : "default" }}
                    onClick={() => info.href && window.open(info.href, "_self")}
                  >
                    <div style={{
                      width: 52, height: 52, borderRadius: 14,
                      background: `${info.color}12`,
                      border: `1px solid ${info.color}20`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: info.color, fontSize: 22, flexShrink: 0,
                      transition: "all 0.3s",
                    }}>
                      {info.icon}
                    </div>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: 11, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 600 }}>{info.label}</div>
                      <div style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 500 }}>{info.value}</div>
                    </div>
                  </div>
                ))}

                {/* Social media */}
                <div style={{ marginTop: 8 }}>
                  <h3 style={{ color: "var(--text-deep-muted)", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", marginBottom: 12, fontWeight: 700, paddingLeft: 4 }}>
                    {lang === "uz" ? "Ijtimoiy tarmoqlar" : lang === "ru" ? "Социальные сети" : "Social Media"}
                  </h3>
                  <div style={{ display: "flex", gap: 12 }}>
                    {socialLinks.map((social) => (
                      <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer"
                        className="glass-light glass-hover"
                        style={{
                          flex: 1, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12,
                          textDecoration: "none", color: "var(--foreground)",
                        }}
                      >
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--border-light-color)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)" }}>
                          {social.icon}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>{social.label}</div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{social.desc}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Form */}
              {success ? (
                <div className="glass animate-scale-in" style={{ padding: 60, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{
                    width: 80, height: 80, borderRadius: "50%",
                    background: "rgba(34,197,94,0.1)", border: "2px solid rgba(34,197,94,0.2)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 24,
                  }}>
                    <HiCheckCircle style={{ fontSize: 40, color: "#22c55e" }} />
                  </div>
                  <h2 style={{ color: "#22c55e", fontSize: 22, marginBottom: 12, fontFamily: "'Playfair Display', serif" }}>{t("contact.success")}</h2>
                  <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 24 }}>
                    {lang === "uz" ? "Tez orada siz bilan bog'lanamiz" : lang === "ru" ? "Мы свяжемся с вами в ближайшее время" : "We'll get back to you shortly"}
                  </p>
                  <button onClick={() => setSuccess(false)} className="btn-outline">{lang === "uz" ? "Yana yuborish" : lang === "ru" ? "Отправить ещё" : "Send Another"}</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="glass" style={{ padding: 36 }}>
                  <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 600, marginBottom: 24, fontFamily: "'Playfair Display', serif" }}>
                    {lang === "uz" ? "Xabar yuborish" : lang === "ru" ? "Отправить сообщение" : "Send a Message"}
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{t("contact.name")} *</label>
                      <input className="input-field" value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder={lang === "uz" ? "Ismingizni kiriting" : lang === "ru" ? "Введите ваше имя" : "Enter your name"} />
                    </div>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{t("contact.email")} *</label>
                      <input className="input-field" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required placeholder="email@example.com" />
                    </div>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{t("contact.subject")} *</label>
                      <input className="input-field" value={form.subject} onChange={(e) => update("subject", e.target.value)} required placeholder={lang === "uz" ? "Xabar mavzusi" : lang === "ru" ? "Тема сообщения" : "Message subject"} />
                    </div>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>{t("contact.message")} *</label>
                      <textarea className="input-field" rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} required style={{ resize: "vertical" }} placeholder={lang === "uz" ? "Xabaringizni yozing..." : lang === "ru" ? "Напишите ваше сообщение..." : "Write your message..."} />
                    </div>
                  </div>
                  <button type="submit" className="btn-gold" style={{ width: "100%", justifyContent: "center", marginTop: 24, padding: 16, fontSize: 15 }} disabled={loading}>
                    {loading ? t("common.loading") : <><HiPaperAirplane style={{ transform: "rotate(45deg)" }} /> {t("contact.submit")}</>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
