"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiClock, HiUser, HiCash, HiTrendingUp, HiDocumentText, HiCheckCircle, HiExclamation, HiRefresh } from "react-icons/hi";

interface ShiftHistoryRecord {
  id: string;
  cashierName: string;
  openedAt: string;
  closedAt: string;
  startingCash: number;
  expectedCash: number;
  actualCash: number;
  variance: number;
  cardPayments: number;
  totalSales: number;
  status: "closed";
  role: "chef" | "waiter";
}

interface ChefShift {
  id: string;
  staffName: string;
  role: "chef";
  openedAt: string;
  status: "open";
  itemsPrepared: number;
}

interface WaiterShift {
  id: string;
  staffName: string;
  role: "waiter";
  openedAt: string;
  status: "open";
  startingCash: number;
  totalSales: number;
  cardPayments: number;
  expectedCash: number;
}

const STORAGE_SHIFTS_HISTORY_KEY = "osio_shifts_history";
const STORAGE_CHEF_SHIFT_KEY = "osio_chef_active_shift";
const STORAGE_WAITER_SHIFT_KEY = "osio_waiter_active_shift";

export default function ShiftsPage() {
  const { lang } = useLanguage();
  const [shiftsHistory, setShiftsHistory] = useState<ShiftHistoryRecord[]>([]);
  const [activeChefShift, setActiveChefShift] = useState<ChefShift | null>(null);
  const [activeWaiterShift, setActiveWaiterShift] = useState<WaiterShift | null>(null);

  // Load shifts info from localStorage
  const loadShiftsData = () => {
    const savedHistory = localStorage.getItem(STORAGE_SHIFTS_HISTORY_KEY);
    const savedChef = localStorage.getItem(STORAGE_CHEF_SHIFT_KEY);
    const savedWaiter = localStorage.getItem(STORAGE_WAITER_SHIFT_KEY);

    if (savedHistory) {
      setShiftsHistory(JSON.parse(savedHistory));
    } else {
      // Setup some sample shifts
      const samples: ShiftHistoryRecord[] = [
        {
          id: "shift-1",
          cashierName: "Dilshodbek K. (Ofitsiant)",
          openedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toLocaleString(),
          closedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toLocaleString(),
          startingCash: 500000,
          expectedCash: 3500000,
          actualCash: 3500000,
          variance: 0,
          cardPayments: 4200000,
          totalSales: 7200000,
          status: "closed",
          role: "waiter"
        },
        {
          id: "shift-2",
          cashierName: "Farrux R. (Oshpaz)",
          openedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toLocaleString(),
          closedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toLocaleString(),
          startingCash: 0,
          expectedCash: 0,
          actualCash: 0,
          variance: 0,
          cardPayments: 0,
          totalSales: 86, // prepared dishes count
          status: "closed",
          role: "chef"
        }
      ];
      setShiftsHistory(samples);
      localStorage.setItem(STORAGE_SHIFTS_HISTORY_KEY, JSON.stringify(samples));
    }

    if (savedChef) {
      setActiveChefShift(JSON.parse(savedChef));
    } else {
      setActiveChefShift(null);
    }

    if (savedWaiter) {
      setActiveWaiterShift(JSON.parse(savedWaiter));
    } else {
      setActiveWaiterShift(null);
    }
  };

  useEffect(() => {
    loadShiftsData();
    // Auto refresh status when tab changes focus or on interval
    const interval = setInterval(loadShiftsData, 10000);
    return () => clearInterval(interval);
  }, []);

  const formatMoney = (n: number) => {
    return n.toLocaleString("uz-UZ") + " so'm";
  };

  const t = (uz: string, ru: string, en: string) => lang === "uz" ? uz : lang === "ru" ? ru : en;

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif" }}>
            🔑 {t("Ishchilar Smenalari Monitör", "Монитор Смен Персонала", "Staff Shifts Real-Time Monitor")}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            {t("Oshxona oshpazlari va ofitsiantlar smenalarini real-vaqt rejimida kuzatish va nazorat qilish", "Мониторинг смен поваров и официантов в режиме реального времени", "Real-time auditing and monitoring of kitchen chefs and waiters work shifts")}
          </p>
        </div>

        <button onClick={loadShiftsData} className="btn-outline" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px" }}>
          <HiRefresh /> {t("Yangilash", "Обновить", "Refresh")}
        </button>
      </div>

      {/* Real-time Workers Shifts Status Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginBottom: 40 }} className="responsive-grid-2">
        
        {/* Chef (Oshpaz) Shift Status */}
        <div className="admin-card" style={{ borderLeft: activeChefShift ? "4px solid #22c55e" : "4px solid #ef4444" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
              👨‍🍳 {t("Chef (Oshpaz) Smenasi", "Смена Шеф-повара", "Chef Kitchen Shift")}
            </h3>
            <span style={{
              fontSize: 11, padding: "4px 10px", borderRadius: 12, fontWeight: 600,
              background: activeChefShift ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
              color: activeChefShift ? "#22c55e" : "#ef4444"
            }}>
              {activeChefShift ? t("ON SHIFT (Ishda)", "АКТИВНА", "ON SHIFT") : t("OFF SHIFT (Yopiq)", "ЗАКРЫТА", "OFF SHIFT")}
            </span>
          </div>

          {activeChefShift ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Ochilgan vaqti", "Время открытия", "Opened at")}:</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{new Date(activeChefShift.openedAt).toLocaleTimeString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Ish boshlagan sana", "Дата начала", "Started date")}:</span>
                <span style={{ color: "#fff" }}>{new Date(activeChefShift.openedAt).toLocaleDateString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, borderTop: "1px solid var(--border-color)", paddingTop: 12 }}>
                <span style={{ color: "var(--gold)", fontWeight: 600 }}>{t("Tayyorlagan taomlari", "Приготовлено блюд", "Meals cooked total")}:</span>
                <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: 16 }}>{activeChefShift.itemsPrepared} taom</span>
              </div>
            </div>
          ) : (
            <div style={{ padding: "20px 0", textAlign: "center", color: "var(--text-deep-muted)", fontSize: 13 }}>
              ⚠️ {t("Oshpaz smenasi ochilmagan", "Шеф-повар еще не открыл смену", "Chef has not started shift yet")}
            </div>
          )}
        </div>

        {/* Waiter (Ofitsiant) Shift Status */}
        <div className="admin-card" style={{ borderLeft: activeWaiterShift ? "4px solid #22c55e" : "4px solid #ef4444" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
              📋 {t("Waiter (Ofitsiant) Smenasi", "Смена Официанта", "Waiter Floor Shift")}
            </h3>
            <span style={{
              fontSize: 11, padding: "4px 10px", borderRadius: 12, fontWeight: 600,
              background: activeWaiterShift ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
              color: activeWaiterShift ? "#22c55e" : "#ef4444"
            }}>
              {activeWaiterShift ? t("ON SHIFT (Ishda)", "АКТИВНА", "ON SHIFT") : t("OFF SHIFT (Yopiq)", "ЗАКРЫТА", "OFF SHIFT")}
            </span>
          </div>

          {activeWaiterShift ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Ochilgan vaqti", "Время открытия", "Opened at")}:</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{new Date(activeWaiterShift.openedAt).toLocaleTimeString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Boshlang'ich kassa", "Начальная касса", "Starting cash")}:</span>
                <span style={{ color: "#fff" }}>{formatMoney(activeWaiterShift.startingCash)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Smena sotuvlari", "Продажи", "Shift sales total")}:</span>
                <span style={{ color: "#fff" }}>{formatMoney(activeWaiterShift.totalSales)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, borderTop: "1px solid var(--border-color)", paddingTop: 12 }}>
                <span style={{ color: "var(--gold)", fontWeight: 600 }}>{t("Kutilayotgan kassa", "Ожидаемая касса", "Expected cash balance")}:</span>
                <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: 16 }}>{formatMoney(activeWaiterShift.expectedCash)}</span>
              </div>
            </div>
          ) : (
            <div style={{ padding: "20px 0", textAlign: "center", color: "var(--text-deep-muted)", fontSize: 13 }}>
              ⚠️ {t("Ofitsiant smenasi ochilmagan", "Официант еще не открыл смену", "Waiter has not started shift yet")}
            </div>
          )}
        </div>

      </div>

      {/* Shifts History Log */}
      <div className="admin-card">
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", marginBottom: 20, fontFamily: "'Playfair Display', serif", display: "flex", alignItems: "center", gap: 10 }}>
          <HiDocumentText style={{ color: "var(--gold)" }} /> {t("Smenalar Tarixi & Kassa Hisobotlari", "Архив Смен и Сверка Кассы", "Shifts History & Cash Auditing Logs")}
        </h3>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Ishchi ismi / Roli", "Сотрудник / Роль", "Staff Name / Role")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Ochilgan vaqt", "Открытие", "Opened At")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Yopilgan vaqt", "Закрытие", "Closed At")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Boshlang'ich naqd", "Нач. касса", "Start cash")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Jami savdo", "Выручка", "Sales total")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Kutilgan kassa", "Ожидалось", "Expected cash")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Haqiqiy kassa", "Сдано", "Actual cash")}</th>
                <th style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{t("Farqi (Kassa)", "Разница", "Variance")}</th>
              </tr>
            </thead>
            <tbody>
              {shiftsHistory.map((shift) => {
                const isChef = shift.role === "chef";
                const isOK = (shift.variance || 0) === 0;
                return (
                  <tr key={shift.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 600, color: "#fff" }}>{shift.cashierName}</div>
                      <div style={{ fontSize: 11, color: isChef ? "#3b82f6" : "var(--gold)" }}>
                        {isChef ? t("Oshpaz", "Шеф-повар", "Chef") : t("Ofitsiant", "Официант", "Waiter")}
                      </div>
                    </td>
                    <td style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{shift.openedAt}</td>
                    <td style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{shift.closedAt}</td>
                    <td style={{ padding: 12, color: "#fff", fontSize: 13 }}>{isChef ? "-" : formatMoney(shift.startingCash)}</td>
                    <td style={{ padding: 12, color: "#fff", fontSize: 13 }}>
                      {isChef ? `${shift.totalSales} taom` : formatMoney(shift.totalSales)}
                    </td>
                    <td style={{ padding: 12, color: "var(--text-muted)", fontSize: 13 }}>{isChef ? "-" : formatMoney(shift.expectedCash)}</td>
                    <td style={{ padding: 12, color: "#fff", fontSize: 13 }}>{isChef ? "-" : formatMoney(shift.actualCash)}</td>
                    <td style={{ padding: 12 }}>
                      {isChef ? (
                        <span style={{ color: "var(--text-deep-muted)" }}>-</span>
                      ) : isOK ? (
                        <span style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e", padding: "3px 8px", borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                          OK
                        </span>
                      ) : (
                        <span style={{
                          background: (shift.variance || 0) < 0 ? "rgba(239,68,68,0.15)" : "rgba(34,197,94,0.15)",
                          color: (shift.variance || 0) < 0 ? "#ef4444" : "#22c55e",
                          padding: "3px 8px", borderRadius: 4, fontSize: 12, fontWeight: 700
                        }}>
                          {(shift.variance || 0) > 0 ? "+" : ""}{formatMoney(shift.variance || 0)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {shiftsHistory.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ padding: 24, textAlign: "center", color: "var(--text-deep-muted)" }}>
                    {t("Smenalar tarixi mavjud emas", "История смен пуста", "No shifts history logs recorded")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
