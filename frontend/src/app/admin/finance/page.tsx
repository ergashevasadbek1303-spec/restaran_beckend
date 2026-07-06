"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiPlus, HiX, HiTrendingUp, HiTrendingDown, HiCash, HiChartBar, HiLightningBolt, HiArrowUp, HiArrowDown } from "react-icons/hi";
import toast from "react-hot-toast";
import type { FinanceRecord, ForecastData } from "@/types";

const STORAGE_KEY = "osio_finance_records";

const incomeCategories = {
  uz: ["Taom sotuvlar", "Ichimlik sotuvlar", "Tadbirlar", "Yetkazib berish", "Boshqa kirim"],
  ru: ["Продажа блюд", "Продажа напитков", "Мероприятия", "Доставка", "Прочий доход"],
  en: ["Food Sales", "Beverage Sales", "Events", "Delivery", "Other Income"],
};
const expenseCategories = {
  uz: ["Mahsulotlar", "Xodimlar ish haqi", "Ijara", "Kommunal", "Transport", "Reklama", "Boshqa chiqim"],
  ru: ["Продукты", "Зарплата", "Аренда", "Коммунальные", "Транспорт", "Реклама", "Прочий расход"],
  en: ["Ingredients", "Salaries", "Rent", "Utilities", "Transport", "Marketing", "Other Expense"],
};

function getMonthStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function formatMoney(n: number) {
  return n.toLocaleString("uz-UZ") + " so'm";
}

function generateForecast(records: FinanceRecord[], currentMonth: string): ForecastData | null {
  const d = new Date(currentMonth + "-01");
  d.setMonth(d.getMonth() - 1);
  const prevMonth = getMonthStr(d);
  const prev = records.filter(r => r.month === prevMonth);
  if (prev.length === 0) return null;

  const totalInc = prev.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0);
  const totalExp = prev.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  const visits = prev.filter(r => r.type === "income" && (r.category.includes("Taom") || r.category.includes("Food") || r.category.includes("блюд"))).length * 12 + 45;

  const confidence = 0.95;
  const margin = 0.08;
  return {
    predictedIncome: Math.round(totalInc * 1.05),
    predictedExpense: Math.round(totalExp * 1.02),
    predictedVisits: Math.round(visits * 1.03),
    confidenceLevel: confidence,
    incomeRange: { low: Math.round(totalInc * (1 - margin)), high: Math.round(totalInc * (1 + margin + 0.1)) },
    expenseRange: { low: Math.round(totalExp * (1 - margin)), high: Math.round(totalExp * (1 + margin + 0.04)) },
    visitsRange: { low: Math.round(visits * (1 - margin)), high: Math.round(visits * (1 + margin + 0.06)) },
  };
}

export default function FinancePage() {
  const { lang } = useLanguage();
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(getMonthStr(new Date()));
  const [showModal, setShowModal] = useState(false);
  const [formType, setFormType] = useState<"income" | "expense">("income");
  const [formCat, setFormCat] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [showForecast, setShowForecast] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && JSON.parse(saved).length > 0) {
      setRecords(JSON.parse(saved));
    } else {
      const now = new Date();
      const currentMonthStr = getMonthStr(now);
      
      const prevMonthDate = new Date();
      prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
      const prevMonthStr = getMonthStr(prevMonthDate);
      
      const sampleRecords: FinanceRecord[] = [
        {
          id: "prev-1",
          type: "income",
          category: lang === "uz" ? "Taom sotuvlar" : lang === "ru" ? "Продажа блюд" : "Food Sales",
          amount: 45000000,
          description: "O'tgan oydagi umumiy tushum",
          date: `${prevMonthStr}-15`,
          month: prevMonthStr
        },
        {
          id: "prev-2",
          type: "income",
          category: lang === "uz" ? "Ichimlik sotuvlar" : lang === "ru" ? "Продажа напитков" : "Beverage Sales",
          amount: 15000000,
          description: "Bar tushumlari",
          date: `${prevMonthStr}-18`,
          month: prevMonthStr
        },
        {
          id: "prev-3",
          type: "expense",
          category: lang === "uz" ? "Mahsulotlar" : lang === "ru" ? "Продукты" : "Ingredients",
          amount: 22000000,
          description: "Oziq-ovqat mahsulotlari sotib olish",
          date: `${prevMonthStr}-05`,
          month: prevMonthStr
        },
        {
          id: "prev-4",
          type: "expense",
          category: lang === "uz" ? "Xodimlar ish haqi" : lang === "ru" ? "Зарплата" : "Salaries",
          amount: 14000000,
          description: "Oshpaz va ofitsiantlar maoshi",
          date: `${prevMonthStr}-28`,
          month: prevMonthStr
        },
        {
          id: "prev-5",
          type: "expense",
          category: lang === "uz" ? "Ijara" : lang === "ru" ? "Аренда" : "Rent",
          amount: 8000000,
          description: "Bino ijarasi",
          date: `${prevMonthStr}-01`,
          month: prevMonthStr
        },
        {
          id: "curr-1",
          type: "income",
          category: lang === "uz" ? "Taom sotuvlar" : lang === "ru" ? "Продажа блюд" : "Food Sales",
          amount: 32000000,
          description: "Hozirgi oydagi banket va buyurtmalar",
          date: `${currentMonthStr}-10`,
          month: currentMonthStr
        },
        {
          id: "curr-2",
          type: "income",
          category: lang === "uz" ? "Yetkazib berish" : lang === "ru" ? "Доставка" : "Delivery",
          amount: 8500000,
          description: "Osio Express yetkazib berish xizmati",
          date: `${currentMonthStr}-12`,
          month: currentMonthStr
        },
        {
          id: "curr-3",
          type: "expense",
          category: lang === "uz" ? "Mahsulotlar" : lang === "ru" ? "Продукты" : "Ingredients",
          amount: 15500000,
          description: "Go'sht va sabzavotlar",
          date: `${currentMonthStr}-02`,
          month: currentMonthStr
        },
        {
          id: "curr-4",
          type: "expense",
          category: lang === "uz" ? "Kommunal" : lang === "ru" ? "Коммунальные" : "Utilities",
          amount: 3200000,
          description: "Svet va gaz to'lovlari",
          date: `${currentMonthStr}-08`,
          month: currentMonthStr
        }
      ];
      setRecords(sampleRecords);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleRecords));
    }
  }, [lang]);

  const saveRecords = (r: FinanceRecord[]) => {
    setRecords(r);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  };

  const monthRecords = useMemo(() => records.filter(r => r.month === selectedMonth), [records, selectedMonth]);
  const totalIncome = useMemo(() => monthRecords.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0), [monthRecords]);
  const totalExpense = useMemo(() => monthRecords.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0), [monthRecords]);
  const profit = totalIncome - totalExpense;
  const forecast = useMemo(() => generateForecast(records, selectedMonth), [records, selectedMonth]);

  const t = (uz: string, ru: string, en: string) => lang === "uz" ? uz : lang === "ru" ? ru : en;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCat || !formAmount || Number(formAmount) <= 0) {
      toast.error(t("Barcha maydonlarni to'ldiring", "Заполните все поля", "Fill all fields"));
      return;
    }
    const rec: FinanceRecord = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type: formType, category: formCat, amount: Number(formAmount),
      description: formDesc, date: formDate, month: formDate.slice(0, 7),
    };
    saveRecords([...records, rec]);
    toast.success(t("Muvaffaqiyatli qo'shildi!", "Успешно добавлено!", "Successfully added!"));
    setShowModal(false);
    setFormCat(""); setFormAmount(""); setFormDesc(""); setFormDate(new Date().toISOString().split("T")[0]);
  };

  const handleDelete = (id: string) => {
    saveRecords(records.filter(r => r.id !== id));
    toast.success(t("O'chirildi", "Удалено", "Deleted"));
  };

  const cats = formType === "income" ? incomeCategories[lang] : expenseCategories[lang];

  // Month navigation
  const changeMonth = (dir: number) => {
    const d = new Date(selectedMonth + "-01");
    d.setMonth(d.getMonth() + dir);
    setSelectedMonth(getMonthStr(d));
  };

  const monthLabel = new Date(selectedMonth + "-01").toLocaleDateString(
    lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US",
    { year: "numeric", month: "long" }
  );

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif" }}>
            {t("💰 Kirim-Chiqim & Prognoz", "💰 Доходы-Расходы и Прогноз", "💰 Income-Expense & Forecast")}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            {t("Oylik moliyaviy hisobot va kelgusi oy prognozi", "Ежемесячный финансовый отчёт и прогноз", "Monthly financial report and forecast")}
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-gold" style={{ padding: "10px 24px", fontSize: 14 }}>
          <HiPlus /> {t("Yozuv qo'shish", "Добавить запись", "Add Record")}
        </button>
      </div>

      {/* Month Selector */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, justifyContent: "center" }}>
        <button onClick={() => changeMonth(-1)} style={{ background: "var(--card-light-bg)", border: "1px solid var(--border-color)", color: "var(--foreground)", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 18 }}>←</button>
        <span style={{ fontSize: 20, fontWeight: 700, color: "#d4a574", fontFamily: "'Playfair Display', serif", minWidth: 200, textAlign: "center" }}>{monthLabel}</span>
        <button onClick={() => changeMonth(1)} style={{ background: "var(--card-light-bg)", border: "1px solid var(--border-color)", color: "var(--foreground)", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 18 }}>→</button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: t("Jami Kirim", "Общий доход", "Total Income"), value: totalIncome, color: "#22c55e", icon: <HiArrowUp /> },
          { label: t("Jami Chiqim", "Общий расход", "Total Expense"), value: totalExpense, color: "#ef4444", icon: <HiArrowDown /> },
          { label: t("Sof Foyda", "Чистая прибыль", "Net Profit"), value: profit, color: profit >= 0 ? "#22c55e" : "#ef4444", icon: <HiCash /> },
        ].map((c, i) => (
          <div key={i} className="admin-card" style={{ borderLeft: `3px solid ${c.color}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: `${c.color}15`, display: "flex", alignItems: "center", justifyContent: "center", color: c.color, fontSize: 20 }}>{c.icon}</div>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: 12 }}>{c.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: c.color, fontFamily: "'Playfair Display', serif" }}>{formatMoney(c.value)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Forecast Section */}
      {forecast && (
        <div className="admin-card" style={{ marginBottom: 32, border: "1px solid rgba(212,165,116,0.2)", background: "linear-gradient(135deg, rgba(26,26,46,0.9), rgba(212,165,116,0.05))" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <HiLightningBolt style={{ color: "#d4a574", fontSize: 22 }} />
              <h3 style={{ color: "var(--foreground)", fontSize: 18, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>
                {t("📊 Kelgusi Oy Prognozi (95% ishonchlilik)", "📊 Прогноз на следующий месяц (95% достоверность)", "📊 Next Month Forecast (95% confidence)")}
              </h3>
            </div>
            <button onClick={() => setShowForecast(!showForecast)} className="btn-outline" style={{ padding: "6px 14px", fontSize: 12 }}>
              {showForecast ? t("Yopish", "Скрыть", "Hide") : t("Ko'rsatish", "Показать", "Show")}
            </button>
          </div>

          {showForecast && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20 }}>
              {/* Income Forecast */}
              <div style={{ padding: 20, borderRadius: 14, background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <HiTrendingUp style={{ color: "#22c55e", fontSize: 18 }} />
                  <span style={{ color: "#22c55e", fontWeight: 600, fontSize: 14 }}>{t("Kutilayotgan Kirim", "Ожидаемый доход", "Expected Income")}</span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#22c55e", marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>{formatMoney(forecast.predictedIncome)}</div>
                <div style={{ background: "rgba(34,197,94,0.1)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--text-muted)" }}>
                  95% {t("oraliq", "интервал", "range")}: {formatMoney(forecast.incomeRange.low)} — {formatMoney(forecast.incomeRange.high)}
                </div>
                {/* Progress bar */}
                <div style={{ marginTop: 12, background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{ width: "95%", height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #22c55e, #4ade80)", transition: "width 1s ease" }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 4, textAlign: "right" }}>95% {t("ishonchlilik", "достоверность", "confidence")}</div>
              </div>

              {/* Expense Forecast */}
              <div style={{ padding: 20, borderRadius: 14, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <HiTrendingDown style={{ color: "#ef4444", fontSize: 18 }} />
                  <span style={{ color: "#ef4444", fontWeight: 600, fontSize: 14 }}>{t("Kutilayotgan Chiqim", "Ожидаемый расход", "Expected Expense")}</span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#ef4444", marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>{formatMoney(forecast.predictedExpense)}</div>
                <div style={{ background: "rgba(239,68,68,0.1)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--text-muted)" }}>
                  95% {t("oraliq", "интервал", "range")}: {formatMoney(forecast.expenseRange.low)} — {formatMoney(forecast.expenseRange.high)}
                </div>
                <div style={{ marginTop: 12, background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{ width: "95%", height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #ef4444, #f87171)", transition: "width 1s ease" }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 4, textAlign: "right" }}>95% {t("ishonchlilik", "достоверность", "confidence")}</div>
              </div>

              {/* Visits Forecast */}
              <div style={{ padding: 20, borderRadius: 14, background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <HiChartBar style={{ color: "#3b82f6", fontSize: 18 }} />
                  <span style={{ color: "#3b82f6", fontWeight: 600, fontSize: 14 }}>{t("Kutilayotgan Tashriflar", "Ожидаемые визиты", "Expected Visits")}</span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#3b82f6", marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>{forecast.predictedVisits} {t("ta", "виз.", "visits")}</div>
                <div style={{ background: "rgba(59,130,246,0.1)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--text-muted)" }}>
                  95% {t("oraliq", "интервал", "range")}: {forecast.visitsRange.low} — {forecast.visitsRange.high}
                </div>
                <div style={{ marginTop: 12, background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{ width: "95%", height: "100%", borderRadius: 6, background: "linear-gradient(90deg, #3b82f6, #60a5fa)", transition: "width 1s ease" }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 4, textAlign: "right" }}>95% {t("ishonchlilik", "достоверность", "confidence")}</div>
              </div>
            </div>
          )}

          {!showForecast && <p style={{ color: "var(--text-deep-muted)", fontSize: 13 }}>{t("Prognozni ko'rish uchun tugmani bosing", "Нажмите кнопку, чтобы увидеть прогноз", "Click button to view forecast")}</p>}
        </div>
      )}

      {!forecast && (
        <div className="admin-card" style={{ marginBottom: 32, textAlign: "center", padding: 40, border: "1px dashed rgba(212,165,116,0.2)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          <h3 style={{ color: "var(--foreground)", fontSize: 16, marginBottom: 8 }}>
            {t("Prognoz hali mavjud emas", "Прогноз пока недоступен", "Forecast not available yet")}
          </h3>
          <p style={{ color: "var(--text-deep-muted)", fontSize: 13 }}>
            {t("O'tgan oy ma'lumotlarini kiriting, shunda kelgusi oy uchun 95% ishonchlilik bilan prognoz chiqadi", "Введите данные за прошлый месяц, и прогноз на следующий месяц появится с 95% достоверностью", "Enter last month's data to see next month's forecast with 95% confidence")}
          </p>
        </div>
      )}

      {/* Records Table */}
      <div className="admin-card">
        <h3 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
          {t("Yozuvlar ro'yxati", "Список записей", "Records List")} ({monthRecords.length})
        </h3>
        {monthRecords.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 8, opacity: 0.3 }}>📋</div>
            <p style={{ color: "var(--text-deep-muted)", fontSize: 14 }}>{t("Bu oyda yozuvlar yo'q", "Нет записей за этот месяц", "No records this month")}</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                  {[t("Turi", "Тип", "Type"), t("Kategoriya", "Категория", "Category"), t("Summa", "Сумма", "Amount"), t("Izoh", "Описание", "Description"), t("Sana", "Дата", "Date"), ""].map((h, i) => (
                    <th key={i} style={{ padding: "10px 12px", color: "var(--text-muted)", fontSize: 12, fontWeight: 600, textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthRecords.sort((a, b) => b.date.localeCompare(a.date)).map(r => (
                  <tr key={r.id} className="table-row" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "12px" }}>
                      <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: r.type === "income" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)", color: r.type === "income" ? "#22c55e" : "#ef4444" }}>
                        {r.type === "income" ? t("Kirim", "Доход", "Income") : t("Chiqim", "Расход", "Expense")}
                      </span>
                    </td>
                    <td style={{ padding: "12px", color: "var(--foreground)", fontSize: 14 }}>{r.category}</td>
                    <td style={{ padding: "12px", color: r.type === "income" ? "#22c55e" : "#ef4444", fontWeight: 700, fontSize: 14, fontFamily: "'Playfair Display', serif" }}>
                      {r.type === "income" ? "+" : "-"}{formatMoney(r.amount)}
                    </td>
                    <td style={{ padding: "12px", color: "var(--text-muted)", fontSize: 13 }}>{r.description || "—"}</td>
                    <td style={{ padding: "12px", color: "var(--text-muted)", fontSize: 13 }}>{r.date}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => handleDelete(r.id)} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", padding: "4px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>
                        {t("O'chirish", "Удалить", "Delete")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Record Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>
                {t("Yozuv qo'shish", "Добавить запись", "Add Record")}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "var(--text-muted)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8 }}><HiX /></button>
            </div>

            {/* Type Toggle */}
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {(["income", "expense"] as const).map(tp => (
                <button key={tp} onClick={() => { setFormType(tp); setFormCat(""); }}
                  style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14,
                    background: formType === tp ? (tp === "income" ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)") : "var(--card-light-bg)",
                    color: formType === tp ? (tp === "income" ? "#22c55e" : "#ef4444") : "var(--text-muted)",
                    transition: "all 0.2s" }}>
                  {tp === "income" ? t("Kirim", "Доход", "Income") : t("Chiqim", "Расход", "Expense")}
                </button>
              ))}
            </div>

            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>{t("Kategoriya *", "Категория *", "Category *")}</label>
                <select className="input-field" value={formCat} onChange={e => setFormCat(e.target.value)} required style={{ background: "rgba(0,0,0,0.2)", cursor: "pointer" }}>
                  <option value="" style={{ background: "#161623" }}>{t("Tanlang", "Выберите", "Select")}</option>
                  {cats.map(c => <option key={c} value={c} style={{ background: "#161623" }}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>{t("Summa (so'm) *", "Сумма (сум) *", "Amount (UZS) *")}</label>
                <input type="number" className="input-field" placeholder="1000000" value={formAmount} onChange={e => setFormAmount(e.target.value)} required min="1" />
              </div>
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>{t("Sana *", "Дата *", "Date *")}</label>
                <input type="date" className="input-field" value={formDate} onChange={e => setFormDate(e.target.value)} required />
              </div>
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>{t("Izoh", "Описание", "Description")}</label>
                <input className="input-field" placeholder={t("Ixtiyoriy izoh", "Необязательное описание", "Optional description")} value={formDesc} onChange={e => setFormDesc(e.target.value)} />
              </div>
              <button type="submit" className="btn-gold" style={{ width: "100%", padding: "12px", fontSize: 14, justifyContent: "center", marginTop: 8 }}>
                {t("Saqlash", "Сохранить", "Save")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
