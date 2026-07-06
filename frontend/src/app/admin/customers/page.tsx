"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { HiSearch, HiUsers, HiStar, HiClipboardList, HiOutlineChatAlt } from "react-icons/hi";
import { useLanguage } from "@/context/LanguageContext";

interface Customer {
  id: number;
  name: string;
  phone: string;
  total_orders: number;
  total_spent: number;
  visits_count: number;
  fav_items: string[];
  loyalty_level: "VIP" | "Gold" | "Silver" | "Bronze";
  waiter_note_uz: string;
  waiter_note_ru: string;
  waiter_note_en: string;
  last_visit: string;
}

const getMockCustomers = (): Customer[] => [
  {
    id: 1,
    name: "Shaxzod Alimov",
    phone: "+998901234567",
    total_orders: 14,
    total_spent: 680000,
    visits_count: 8,
    fav_items: ["Toshkent Oshi (Palov)", "Limonli Ko'k Choy"],
    loyalty_level: "VIP",
    waiter_note_uz: "Ushbu mehmon deraza yonidagi stollarni afzal ko'radi va ko'k choyni limon bilan ichadi.",
    waiter_note_ru: "Этот гость предпочитает столики у окна и пьет зеленый чай с лимоном.",
    waiter_note_en: "This guest prefers window seats and drinks green tea with lemon.",
    last_visit: "2026-07-02"
  },
  {
    id: 2,
    name: "Dilnoza Karimova",
    phone: "+998935552211",
    total_orders: 8,
    total_spent: 320000,
    visits_count: 5,
    fav_items: ["Tuxum Barak", "Mastava"],
    loyalty_level: "Gold",
    waiter_note_uz: "Mastava taomini achchiqroq qilishni so'raydi. Shirinliklarni yoqtiradi.",
    waiter_note_ru: "Просит делать маставу острее. Любит десерты.",
    waiter_note_en: "Asks for spicier Mastava. Loves desserts.",
    last_visit: "2026-06-28"
  },
  {
    id: 3,
    name: "Bobur Mansurov",
    phone: "+998978887766",
    total_orders: 5,
    total_spent: 280000,
    visits_count: 3,
    fav_items: ["Qo'y Go'shtidan Shashlik", "Achchiq-Chuchuq Salati"],
    loyalty_level: "Silver",
    waiter_note_uz: "Piyozni ko'p solishni so'raydi. Limonad ichimliklarni yoqtiradi.",
    waiter_note_ru: "Просит класть больше лука. Любит лимонады.",
    waiter_note_en: "Requests extra onions. Prefers lemonade drinks.",
    last_visit: "2026-07-01"
  },
  {
    id: 4,
    name: "Malika Sharipova",
    phone: "+998991114455",
    total_orders: 3,
    total_spent: 980000,
    visits_count: 2,
    fav_items: ["Toshkent Oshi (Palov)", "Sho'rva"],
    loyalty_level: "Bronze",
    waiter_note_uz: "Yaxshi xizmat uchun choychaqani saxovat bilan beradi.",
    waiter_note_ru: "Щедро оставляет чаевые за хорошее обслуживание.",
    waiter_note_en: "Generously tips for excellent service.",
    last_visit: "2026-06-25"
  }
];

export default function AdminCustomersPage() {
  const { lang } = useLanguage();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);

  const load = () => {
    api.get("/customers/")
      .then((r) => {
        if (Array.isArray(r.data) && r.data.length > 0) {
          setCustomers(r.data);
        } else {
          setCustomers(getMockCustomers());
        }
      })
      .catch(() => {
        setCustomers(getMockCustomers());
      });
  };

  useEffect(load, []);

  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchesLevel = filterLevel === "all" || c.loyalty_level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case "VIP":
        return "#ef4444";
      case "Gold":
        return "#fbbf24";
      case "Silver":
        return "#94a3b8";
      default:
        return "#b45309";
    }
  };

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--foreground)" }}>
            {lang === "uz" ? "Mijozlar Bazasi (CRM)" : lang === "ru" ? "База Клиентов (CRM)" : "Customer Base (CRM)"}
          </h1>
          <p style={{ color: "var(--text-deep-muted)", fontSize: 13, marginTop: 4 }}>
            {lang === "uz"
              ? `Tizimda jami ${customers.length} ta ro'yxatdan o'tgan mehmon mavjud`
              : lang === "ru"
              ? `Всего в системе зарегистрировано ${customers.length} гостей`
              : `Total registered guests in system: ${customers.length}`}
          </p>
        </div>
      </div>

      {/* Filters & search */}
      <div className="admin-card" style={{ display: "flex", gap: 16, marginBottom: 24, padding: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
          <HiSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-deep-muted)", fontSize: 16 }} />
          <input
            className="input-field"
            placeholder={lang === "uz" ? "Ism yoki telefon raqam bo'yicha qidirish..." : lang === "ru" ? "Поиск по имени или телефону..." : "Search by name or phone..."}
            style={{ paddingLeft: 38 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          {["all", "VIP", "Gold", "Silver", "Bronze"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                border: filterLevel === lvl ? "1px solid var(--gold)" : "1px solid var(--border-color)",
                background: filterLevel === lvl ? "rgba(212, 165, 116, 0.1)" : "rgba(255,255,255,0.02)",
                color: filterLevel === lvl ? "var(--gold)" : "var(--text-muted)",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {lvl === "all" ? (lang === "uz" ? "Barchasi" : lang === "ru" ? "Все" : "All") : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Customer List Table */}
      <div className="admin-card" style={{ padding: 0, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
              {[
                lang === "uz" ? "Mehmon" : lang === "ru" ? "Гость" : "Guest",
                lang === "uz" ? "Telefon" : lang === "ru" ? "Телефон" : "Phone",
                lang === "uz" ? "Tashriflar soni" : lang === "ru" ? "Кол-во визитов" : "Visits",
                lang === "uz" ? "Jami xarajat" : lang === "ru" ? "Всего потрачено" : "Total Spent",
                lang === "uz" ? "Daraja" : lang === "ru" ? "Уровень" : "Level",
                lang === "uz" ? "Sevimli taomlari" : lang === "ru" ? "Любимые блюда" : "Favorites",
                lang === "uz" ? "Ofitsiantga eslatma" : lang === "ru" ? "Памятка официанту" : "Waiter Note",
              ].map((h, i) => (
                <th key={i} style={{ padding: "14px 16px", textAlign: "left", color: "var(--text-muted)", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                className="table-row"
                style={{ borderBottom: "1px solid var(--border-color)", cursor: "pointer" }}
                onClick={() => setSelectedCust(c)}
              >
                <td style={{ padding: "16px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: "rgba(212, 165, 116, 0.1)",
                      border: "1px solid rgba(212, 165, 116, 0.2)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--gold)", fontWeight: 700, fontSize: 14
                    }}>
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>{c.name}</div>
                      <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>ID: #{c.id}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "16px 16px", color: "var(--foreground)", fontSize: 13 }}>{c.phone}</td>
                <td style={{ padding: "16px 16px", color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>{c.visits_count} ta</td>
                <td style={{ padding: "16px 16px", color: "var(--gold)", fontSize: 14, fontWeight: 700 }}>{formatPrice(c.total_spent)}</td>
                <td style={{ padding: "16px 16px" }}>
                  <span style={{
                    padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700,
                    background: `${getLevelColor(c.loyalty_level)}20`,
                    color: getLevelColor(c.loyalty_level),
                    border: `1px solid ${getLevelColor(c.loyalty_level)}35`
                  }}>
                    {c.loyalty_level}
                  </span>
                </td>
                <td style={{ padding: "16px 16px" }}>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {c.fav_items.map((item, idx) => (
                      <span key={idx} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-color)", padding: "2px 6px", borderRadius: 6, fontSize: 11, color: "var(--text-muted)" }}>
                        {item}
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ padding: "16px 16px", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text-muted)", fontSize: 12 }}>
                  💡 {lang === "uz" ? c.waiter_note_uz : lang === "ru" ? c.waiter_note_ru : c.waiter_note_en}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>👥</div>
            <div style={{ color: "var(--text-deep-muted)" }}>
              {lang === "uz" ? "Mijozlar topilmadi" : lang === "ru" ? "Клиенты не найдены" : "No customers found"}
            </div>
          </div>
        )}
      </div>

      {/* Customer Detail Drawer Modal */}
      {selectedCust && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 500,
            display: "flex",
            justifyContent: "flex-end",
          }}
          onClick={() => setSelectedCust(null)}
        >
          <div
            className="glass"
            style={{
              width: "100%",
              maxWidth: 450,
              height: "100%",
              background: "var(--background)",
              borderLeft: "1px solid var(--border-color)",
              display: "flex",
              flexDirection: "column",
              padding: 32,
              boxShadow: "-10px 0 30px rgba(0,0,0,0.2)",
              animation: "slideInRight 0.3s ease-out forwards",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Mehmon Profili" : lang === "ru" ? "Профиль Гостя" : "Guest Profile"}
              </h2>
              <button
                onClick={() => setSelectedCust(null)}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "none",
                  color: "var(--text-muted)",
                  fontSize: 18,
                  cursor: "pointer",
                  padding: "6px 8px",
                  borderRadius: 8,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Profile Card */}
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{
                  width: 80, height: 80, borderRadius: "50%",
                  background: `${getLevelColor(selectedCust.loyalty_level)}15`,
                  border: `2px solid ${getLevelColor(selectedCust.loyalty_level)}40`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: getLevelColor(selectedCust.loyalty_level),
                  fontWeight: 800, fontSize: 32, margin: "0 auto 12px"
                }}>
                  {selectedCust.name.charAt(0)}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>{selectedCust.name}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>{selectedCust.phone}</p>
                <div style={{ marginTop: 8 }}>
                  <span style={{
                    padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                    background: `${getLevelColor(selectedCust.loyalty_level)}20`,
                    color: getLevelColor(selectedCust.loyalty_level),
                  }}>
                    {selectedCust.loyalty_level} Member
                  </span>
                </div>
              </div>

              {/* Stats Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="glass-light" style={{ padding: 16 }}>
                  <div style={{ color: "var(--text-deep-muted)", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                    {lang === "uz" ? "Tashriflar" : "Визиты"}
                  </div>
                  <div style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 700 }}>
                    {selectedCust.visits_count} ta
                  </div>
                </div>
                <div className="glass-light" style={{ padding: 16 }}>
                  <div style={{ color: "var(--text-deep-muted)", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                    {lang === "uz" ? "Jami xarajat" : "Сумма"}
                  </div>
                  <div style={{ color: "var(--gold)", fontSize: 16, fontWeight: 700 }}>
                    {formatPrice(selectedCust.total_spent)}
                  </div>
                </div>
              </div>

              {/* Waiter AI Note Badge */}
              <div style={{
                padding: 16, borderRadius: 12,
                border: "1px solid rgba(212, 165, 116, 0.2)",
                background: "rgba(212, 165, 116, 0.03)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, color: "var(--gold)", fontWeight: 600, fontSize: 13 }}>
                  <HiOutlineChatAlt style={{ fontSize: 16 }} />
                  {lang === "uz" ? "Ofitsiantga Eslatma" : lang === "ru" ? "Памятка Официанту" : "Waiter AI Insight"}
                </div>
                <p style={{ color: "var(--foreground)", fontSize: 13, lineHeight: 1.5 }}>
                  {lang === "uz" ? selectedCust.waiter_note_uz : lang === "ru" ? selectedCust.waiter_note_ru : selectedCust.waiter_note_en}
                </p>
              </div>

              {/* Favorite Items */}
              <div>
                <h4 style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>
                  {lang === "uz" ? "Sevimli Taomlari" : lang === "ru" ? "Любимые Блюда" : "Favorite Dishes"}
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {selectedCust.fav_items.map((item, idx) => (
                    <div key={idx} className="glass-light" style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "var(--foreground)" }}>
                      <span>⭐ {item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* History */}
              <div>
                <h4 style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>
                  {lang === "uz" ? "Tashrif tarixi" : "История посещений"}
                </h4>
                <div className="glass-light" style={{ padding: 12, fontSize: 13, color: "var(--text-muted)" }}>
                  📅 {lang === "uz" ? `Oxirgi marta kelgan: ${selectedCust.last_visit}` : `Последний визит: ${selectedCust.last_visit}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
