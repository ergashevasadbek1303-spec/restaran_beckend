"use client";

import React, { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { HiCalendar, HiUserGroup, HiPhone, HiCheckCircle, HiArrowRight, HiClock, HiLocationMarker, HiTicket } from "react-icons/hi";
import Link from "next/link";

interface Table {
  id: number;
  name: string;
  capacity: number;
  zone: "main" | "terrace" | "vip";
  zoneName: { uz: string; ru: string; en: string };
  shape: "circle" | "rect";
  cx?: number;
  cy?: number;
  r?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export default function ReservationPage() {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState({
    guest_name: "",
    phone: "",
    email: "",
    date: "",
    time: "",
    guests_count: 2,
    special_requests: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);

  // Simulated occupied tables (dynamic simulation)
  const occupiedTables = [3, 8, 11];

  // Restaurant Tables Configuration
  const tables: Table[] = [
    // Main Hall (Asosiy Zal)
    { id: 1, name: "1-stol", capacity: 2, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "circle", cx: 70, cy: 90, r: 24 },
    { id: 2, name: "2-stol", capacity: 4, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "rect", x: 45, y: 155, w: 50, h: 50 },
    { id: 3, name: "3-stol", capacity: 4, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "rect", x: 45, y: 245, w: 50, h: 50 },
    { id: 4, name: "4-stol", capacity: 6, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "rect", x: 175, y: 65, w: 80, h: 50 },
    { id: 5, name: "5-stol", capacity: 4, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "rect", x: 190, y: 155, w: 50, h: 50 },
    { id: 6, name: "6-stol", capacity: 8, zone: "main", zoneName: { uz: "Asosiy Zal", ru: "Главный Зал", en: "Main Hall" }, shape: "rect", x: 165, y: 245, w: 100, h: 50 },
    
    // Terrace (Terrasa)
    { id: 7, name: "7-stol", capacity: 2, zone: "terrace", zoneName: { uz: "Terrasa", ru: "Терраса", en: "Terrace" }, shape: "circle", cx: 390, cy: 90, r: 24 },
    { id: 8, name: "8-stol", capacity: 2, zone: "terrace", zoneName: { uz: "Terrasa", ru: "Терраса", en: "Terrace" }, shape: "circle", cx: 480, cy: 90, r: 24 },
    { id: 9, name: "9-stol", capacity: 4, zone: "terrace", zoneName: { uz: "Terrasa", ru: "Терраса", en: "Terrace" }, shape: "rect", x: 365, y: 155, w: 50, h: 50 },
    { id: 10, name: "10-stol", capacity: 4, zone: "terrace", zoneName: { uz: "Terrasa", ru: "Терраса", en: "Terrace" }, shape: "rect", x: 455, y: 155, w: 50, h: 50 },
    
    // VIP Rooms (VIP Xonalar)
    { id: 11, name: "11-stol", capacity: 10, zone: "vip", zoneName: { uz: "VIP Xona 1", ru: "VIP Комната 1", en: "VIP Room 1" }, shape: "rect", x: 590, y: 65, w: 80, h: 80 },
    { id: 12, name: "12-stol", capacity: 12, zone: "vip", zoneName: { uz: "VIP Xona 2", ru: "VIP Комната 2", en: "VIP Room 2" }, shape: "rect", x: 590, y: 195, w: 80, h: 100 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Append table info to special requests
      const selectedTableObj = tables.find((t) => t.id === selectedTable);
      const tableText = selectedTableObj
        ? `[Stol: ${selectedTableObj.name} (${selectedTableObj.zoneName[lang as "uz" | "ru" | "en"]})]`
        : "";
      const finalRequests = form.special_requests
        ? `${form.special_requests}\n${tableText}`
        : tableText;

      await api.post("/reservations/", { 
        ...form, 
        guests_count: Number(form.guests_count),
        special_requests: finalRequests 
      });
      setSuccess(true);
      toast.success(t("reservation.success"));
      setForm({ guest_name: "", phone: "", email: "", date: "", time: "", guests_count: 2, special_requests: "" });
      setSelectedTable(null);
    } catch {
      toast.error(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string, value: string | number) => setForm((p) => ({ ...p, [field]: value }));

  // Handle table selection
  const handleTableClick = (table: Table) => {
    if (occupiedTables.includes(table.id)) return;
    
    if (selectedTable === table.id) {
      setSelectedTable(null);
    } else {
      setSelectedTable(table.id);
      update("guests_count", table.capacity);
      toast.success(
        lang === "uz" 
          ? `${table.name} tanlandi (${table.capacity} kishilik)` 
          : lang === "ru" 
          ? `Выбран ${table.name} (на ${table.capacity} чел.)` 
          : `${table.name} selected (${table.capacity} guests)`
      );
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  // Time slots
  const timeSlots = [
    "09:00", "12:00", "15:00", "18:00", "21:00", "00:00", "03:00", "06:00"
  ];

  const selectedTableObj = tables.find((t) => t.id === selectedTable);

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 100, minHeight: "100vh" }} className="page-enter">
        <section className="section-padding" style={{ paddingTop: 40 }}>
          <div style={{ maxWidth: 800, margin: "0 auto" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ Osio ✦</div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 8 }}>{t("reservation.title")}</h1>
              <div className="gold-divider" />
              <p style={{ color: "var(--text-muted)", fontSize: 15, marginTop: 16, maxWidth: 500, margin: "16px auto 0" }}>
                {lang === "uz" ? "Stolni oldindan band qiling va kutmasdan keling" : lang === "ru" ? "Забронируйте столик заранее и приходите без ожидания" : "Book your table in advance and come without waiting"}
              </p>
            </div>

            {/* Quick Info Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 36 }}>
              <div className="glass-light" style={{ padding: "16px 14px", textAlign: "center" }}>
                <HiClock style={{ color: "var(--gold)", fontSize: 22, marginBottom: 6 }} />
                <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>
                  {lang === "uz" ? "24/7 (24 soat)" : lang === "ru" ? "24/7 (Круглосуточно)" : "24/7 (Open 24/7)"}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 2 }}>
                  {lang === "uz" ? "Ish vaqti" : lang === "ru" ? "Рабочие часы" : "Working Hours"}
                </div>
              </div>
              <div className="glass-light" style={{ padding: "16px 14px", textAlign: "center" }}>
                <HiPhone style={{ color: "var(--gold)", fontSize: 22, marginBottom: 6 }} />
                <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>93-232-55-45</div>
                <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 2 }}>
                  {lang === "uz" ? "Qo'ng'iroq" : lang === "ru" ? "Позвонить" : "Call Us"}
                </div>
              </div>
              <div className="glass-light" style={{ padding: "16px 14px", textAlign: "center" }}>
                <HiLocationMarker style={{ color: "var(--gold)", fontSize: 22, marginBottom: 6 }} />
                <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>
                  {lang === "uz" ? "Toshkent" : lang === "ru" ? "Ташкент" : "Tashkent"}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 2 }}>
                  {lang === "uz" ? "Manzil" : lang === "ru" ? "Адрес" : "Location"}
                </div>
              </div>
            </div>

            {success ? (
              <div className="glass animate-scale-in" style={{ padding: 70, textAlign: "center" }}>
                <div style={{
                  width: 90, height: 90, borderRadius: "50%",
                  background: "rgba(34,197,94,0.1)", border: "2px solid rgba(34,197,94,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 28px",
                }}>
                  <HiCheckCircle style={{ fontSize: 48, color: "#22c55e" }} />
                </div>
                <h2 style={{ color: "#22c55e", fontSize: 26, marginBottom: 14, fontFamily: "'Playfair Display', serif" }}>{t("reservation.success")}</h2>
                <p style={{ color: "var(--text-muted)", marginBottom: 32, fontSize: 15 }}>
                  {lang === "uz" ? "Biz tez orada siz bilan bog'lanamiz" : lang === "ru" ? "Мы свяжемся с вами в ближайшее время" : "We'll get back to you shortly"}
                </p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <button onClick={() => setSuccess(false)} className="btn-gold">
                    {lang === "uz" ? "Yana band qilish" : lang === "ru" ? "Забронировать ещё" : "Book Again"}
                  </button>
                  <Link href="/menu" className="btn-outline">
                    {t("nav.menu")} <HiArrowRight />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="glass" style={{ padding: "40px 36px" }}>
                {/* Step 1: Name & Phone */}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--gold), var(--gold-dark))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--background)", fontSize: 13, fontWeight: 700,
                    }}>1</div>
                    <span style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>
                      {lang === "uz" ? "Kim band qilmoqchi?" : lang === "ru" ? "Кто бронирует?" : "Who is booking?"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                        {t("reservation.name")} *
                      </label>
                      <input
                        className="input-field"
                        value={form.guest_name}
                        onChange={(e) => update("guest_name", e.target.value)}
                        required
                        placeholder={lang === "uz" ? "Masalan: Alisher" : lang === "ru" ? "Например: Алишер" : "e.g. Alisher"}
                      />
                    </div>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "flex", alignItems: "center", gap: 4, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                        <HiPhone style={{ color: "var(--gold)" }} /> {t("reservation.phone")} *
                      </label>
                      <input
                        className="input-field"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="+998 90 123 45 67"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Date & Time */}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--gold), var(--gold-dark))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--background)", fontSize: 13, fontWeight: 700,
                    }}>2</div>
                    <span style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>
                      {lang === "uz" ? "Qachon kelasiz?" : lang === "ru" ? "Когда придёте?" : "When will you come?"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "flex", alignItems: "center", gap: 4, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                        <HiCalendar style={{ color: "var(--gold)" }} /> {t("reservation.date")} *
                      </label>
                      <input
                        className="input-field"
                        type="date"
                        min={today}
                        value={form.date}
                        onChange={(e) => update("date", e.target.value)}
                        required
                        style={{ colorScheme: "dark" }}
                      />
                    </div>
                    <div>
                      <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                        {t("reservation.time")} *
                      </label>
                      <input
                        className="input-field"
                        type="time"
                        value={form.time}
                        onChange={(e) => update("time", e.target.value)}
                        required
                        style={{ colorScheme: "dark" }}
                      />
                    </div>
                  </div>
                  {/* Quick time selection */}
                  <div>
                    <div style={{ color: "var(--text-deep-muted)", fontSize: 11, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
                      {lang === "uz" ? "Tez tanlash:" : lang === "ru" ? "Быстрый выбор:" : "Quick select:"}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => update("time", time)}
                          style={{
                            padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                            fontSize: 13, fontWeight: 500,
                            background: form.time === time ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "var(--border-light-color)",
                            color: form.time === time ? "var(--background)" : "var(--text-muted)",
                            transition: "all 0.2s",
                            boxShadow: form.time === time ? "0 2px 8px rgba(212,165,116,0.25)" : "none",
                          }}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Step 3: Interactive Floor Map */}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--gold), var(--gold-dark))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--background)", fontSize: 13, fontWeight: 700,
                    }}>3</div>
                    <span style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>
                      {lang === "uz" ? "Stolni tanlang" : lang === "ru" ? "Выберите столик" : "Select a Table"}
                    </span>
                  </div>
                  
                  <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 16 }}>
                    {lang === "uz" 
                      ? "Restoranimizning interaktiv xaritasidan o'zingizga ma'qul stolni tanlang" 
                      : lang === "ru" 
                      ? "Выберите подходящий столик на интерактивной карте нашего ресторана" 
                      : "Choose a suitable table from our restaurant's interactive map"}
                  </p>

                  {/* Map Legend */}
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16, fontSize: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: "rgba(16, 185, 129, 0.15)", border: "1px solid #10b981" }} />
                      <span style={{ color: "var(--text-muted)" }}>{lang === "uz" ? "Bo'sh" : lang === "ru" ? "Свободно" : "Available"}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: "rgba(239, 68, 68, 0.15)", border: "1px solid #ef4444" }} />
                      <span style={{ color: "var(--text-muted)" }}>{lang === "uz" ? "Band" : lang === "ru" ? "Занято" : "Occupied"}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: "rgba(212, 165, 116, 0.3)", border: "1px solid var(--gold)" }} />
                      <span style={{ color: "var(--text-muted)" }}>{lang === "uz" ? "Tanlangan" : lang === "ru" ? "Выбрано" : "Selected"}</span>
                    </div>
                  </div>

                  {/* SVG Container */}
                  <div style={{ 
                    width: "100%", 
                    overflowX: "auto", 
                    background: "rgba(0,0,0,0.2)", 
                    border: "1px solid var(--border-color)", 
                    borderRadius: 16, 
                    padding: 16,
                    position: "relative"
                  }}>
                    <svg viewBox="0 0 700 340" style={{ width: "100%", minWidth: "660px", height: "auto" }}>
                      {/* Zone 1: Main Hall */}
                      <rect x="10" y="10" width="310" height="320" rx="10" fill="none" stroke="rgba(212,165,116,0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
                      <text x="25" y="32" fill="rgba(255,255,255,0.35)" fontSize="11" fontWeight="700" letterSpacing="1">
                        {lang === "uz" ? "ASOSIY ZAL" : lang === "ru" ? "ГЛАВНЫЙ ЗАЛ" : "MAIN HALL"}
                      </text>

                      {/* Zone 2: Terrace */}
                      <rect x="340" y="10" width="200" height="320" rx="10" fill="none" stroke="rgba(212,165,116,0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
                      <text x="355" y="32" fill="rgba(255,255,255,0.35)" fontSize="11" fontWeight="700" letterSpacing="1">
                        {lang === "uz" ? "TERRASA" : lang === "ru" ? "ТЕРРАСА" : "TERRACE"}
                      </text>

                      {/* Zone 3: VIP Rooms */}
                      <rect x="560" y="10" width="130" height="320" rx="10" fill="none" stroke="rgba(212,165,116,0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
                      <text x="575" y="32" fill="rgba(255,255,255,0.35)" fontSize="11" fontWeight="700" letterSpacing="1">
                        {lang === "uz" ? "VIP XONALAR" : lang === "ru" ? "VIP КОМНАТЫ" : "VIP ROOMS"}
                      </text>

                      {/* Render Tables */}
                      {tables.map((table) => {
                        const isOccupied = occupiedTables.includes(table.id);
                        const isSelected = selectedTable === table.id;
                        
                        let fillVal = "rgba(16, 185, 129, 0.08)";
                        let strokeVal = "#10b981";
                        if (isOccupied) {
                          fillVal = "rgba(239, 68, 68, 0.08)";
                          strokeVal = "#ef4444";
                        } else if (isSelected) {
                          fillVal = "rgba(212, 165, 116, 0.25)";
                          strokeVal = "var(--gold)";
                        }

                        const textX = table.shape === "circle" ? table.cx : (table.x! + table.w! / 2);
                        const textY = table.shape === "circle" ? table.cy : (table.y! + table.h! / 2);

                        return (
                          <g 
                            key={table.id} 
                            style={{ cursor: isOccupied ? "not-allowed" : "pointer" }}
                            onClick={() => handleTableClick(table)}
                          >
                            {table.shape === "circle" ? (
                              <circle 
                                cx={table.cx} 
                                cy={table.cy} 
                                r={table.r} 
                                fill={fillVal} 
                                stroke={strokeVal} 
                                strokeWidth="2" 
                                style={{ transition: "all 0.3s" }} 
                              />
                            ) : (
                              <rect 
                                x={table.x} 
                                y={table.y} 
                                width={table.w} 
                                height={table.h} 
                                rx="8"
                                fill={fillVal} 
                                stroke={strokeVal} 
                                strokeWidth="2" 
                                style={{ transition: "all 0.3s" }} 
                              />
                            )}
                            
                            {/* Table Number */}
                            <text 
                              x={textX} 
                              y={table.shape === "circle" ? textY! + 2 : textY! + 2} 
                              textAnchor="middle" 
                              fill={isSelected ? "var(--gold)" : isOccupied ? "#ef4444" : "#ededed"} 
                              fontSize="12" 
                              fontWeight="700"
                            >
                              {table.id}
                            </text>

                            {/* Capacity Info */}
                            <text 
                              x={textX} 
                              y={table.shape === "circle" ? textY! + 14 : textY! + 15} 
                              textAnchor="middle" 
                              fill="rgba(255,255,255,0.4)" 
                              fontSize="9"
                            >
                              {table.capacity}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  
                  {/* Selected Table Info Card */}
                  {selectedTableObj && (
                    <div className="glass-light animate-scale-in" style={{ padding: "12px 18px", marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", borderLeft: "4px solid var(--gold)" }}>
                      <div>
                        <div style={{ color: "var(--gold)", fontSize: 13, fontWeight: 700 }}>
                          {lang === "uz" ? "Tanlangan stol" : lang === "ru" ? "Выбранный столик" : "Selected Table"}
                        </div>
                        <div style={{ color: "#fff", fontSize: 15, fontWeight: 600, marginTop: 2 }}>
                          {selectedTableObj.name} ({selectedTableObj.zoneName[lang as "uz" | "ru" | "en"]})
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
                          {lang === "uz" ? "Sig'imi" : lang === "ru" ? "Вместимость" : "Capacity"}
                        </div>
                        <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
                          <HiUserGroup style={{ color: "var(--gold)" }} /> {selectedTableObj.capacity} {lang === "uz" ? "kishi" : lang === "ru" ? "чел." : "guests"}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Step 4: Guests count selector */}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--gold), var(--gold-dark))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--background)", fontSize: 13, fontWeight: 700,
                    }}>4</div>
                    <span style={{ color: "var(--foreground)", fontSize: 15, fontWeight: 600 }}>
                      {lang === "uz" ? "Nechta kishi?" : lang === "ru" ? "Сколько человек?" : "How many guests?"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => update("guests_count", n)}
                        style={{
                          width: 52, height: 52, borderRadius: 14, border: "none", cursor: "pointer",
                          background: Number(form.guests_count) === n ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "var(--border-light-color)",
                          color: Number(form.guests_count) === n ? "var(--background)" : "var(--text-muted)",
                          fontSize: 16, fontWeight: 700, transition: "all 0.2s",
                          boxShadow: Number(form.guests_count) === n ? "0 4px 12px rgba(212,165,116,0.25)" : "none",
                        }}
                      >
                        {n}
                      </button>
                    ))}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: "var(--text-deep-muted)", fontSize: 13 }}>
                        {lang === "uz" ? "yoki:" : lang === "ru" ? "или:" : "or:"}
                      </span>
                      <input
                        className="input-field"
                        type="number"
                        min={1}
                        max={100}
                        value={form.guests_count}
                        onChange={(e) => update("guests_count", e.target.value)}
                        style={{ width: 70, textAlign: "center", padding: "12px 8px" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Special requests (optional) */}
                <div style={{ marginBottom: 28 }}>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                    {t("reservation.special")}
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    value={form.special_requests}
                    onChange={(e) => update("special_requests", e.target.value)}
                    style={{ resize: "vertical" }}
                    placeholder={lang === "uz" ? "Tug'ilgan kun, bolalar uchun stul, oyna yonida joy..." : lang === "ru" ? "День рождения, детский стул, место у окна..." : "Birthday, high chair, window seat..."}
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn-gold"
                  style={{ width: "100%", justifyContent: "center", padding: 16, fontSize: 16 }}
                  disabled={loading}
                >
                  {loading ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        width: 18, height: 18,
                        border: "2px solid rgba(10,10,10,0.3)",
                        borderTopColor: "#0a0a0a",
                        borderRadius: "50%",
                        animation: "spin-slow 0.6s linear infinite",
                      }} />
                      {t("common.loading")}
                    </span>
                  ) : (
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <HiCalendar /> {t("reservation.submit")}
                    </span>
                  )}
                </button>

                {/* Call alternative */}
                <div style={{ textAlign: "center", marginTop: 20 }}>
                  <div style={{ color: "var(--text-deep-muted)", fontSize: 12, marginBottom: 6 }}>
                    {lang === "uz" ? "yoki telefon orqali band qiling" : lang === "ru" ? "или забронируйте по телефону" : "or book by phone"}
                  </div>
                  <a
                    href="tel:+998932325545"
                    style={{
                      color: "var(--gold)", textDecoration: "none", fontSize: 18, fontWeight: 700,
                      display: "inline-flex", alignItems: "center", gap: 8,
                    }}
                  >
                    <HiPhone /> +998 93 232 55 45
                  </a>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
