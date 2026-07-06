"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiFire, HiCheckCircle, HiClock, HiVolumeUp, HiVolumeOff, HiPlay, HiRefresh, HiClipboardList, HiStop } from "react-icons/hi";
import toast from "react-hot-toast";

interface OrderItem {
  nameUz: string;
  nameEn: string;
  quantity: number;
  note?: string;
  done?: boolean;
}

interface KitchenOrder {
  id: string;
  tableId: number;
  tableNameUz: string;
  tableNameEn: string;
  items: OrderItem[];
  status: "pending" | "cooking" | "ready";
  createdAt: string;
  elapsedMinutes: number;
}

interface ChefShift {
  id: string;
  staffName: string;
  role: "chef";
  openedAt: string;
  closedAt: string | null;
  status: "open" | "closed";
  itemsPrepared: number;
}

const STORAGE_ORDERS_KEY = "osio_active_orders";
const STORAGE_CHEF_SHIFT_KEY = "osio_chef_active_shift";
const STORAGE_SHIFTS_HISTORY_KEY = "osio_shifts_history";

export default function KitchenPage() {
  const { lang } = useLanguage();
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeShift, setActiveShift] = useState<ChefShift | null>(null);

  // Load active orders and shift status
  useEffect(() => {
    const savedOrders = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }

    const savedShift = localStorage.getItem(STORAGE_CHEF_SHIFT_KEY);
    if (savedShift) {
      setActiveShift(JSON.parse(savedShift));
    }
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_ORDERS_KEY && e.newValue) {
        const newOrders = JSON.parse(e.newValue);
        if (newOrders.length > orders.length && soundEnabled) {
          playKitchenBell();
        }
        setOrders(newOrders);
      }
      if (e.key === STORAGE_CHEF_SHIFT_KEY) {
        setActiveShift(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [orders, soundEnabled]);

  // Open Shift
  const handleOpenShift = () => {
    const newShift: ChefShift = {
      id: "chef-shift-" + Date.now(),
      staffName: "Chef (Oshpaz)",
      role: "chef",
      openedAt: new Date().toISOString(),
      closedAt: null,
      status: "open",
      itemsPrepared: 0
    };
    setActiveShift(newShift);
    localStorage.setItem(STORAGE_CHEF_SHIFT_KEY, JSON.stringify(newShift));
    toast.success(lang === "uz" ? "Smena ochildi! Ishni boshlashingiz mumkin." : "Shift opened! You can start working.");
  };

  // Close Shift
  const handleCloseShift = () => {
    if (!activeShift) return;

    const closedShift = {
      ...activeShift,
      closedAt: new Date().toISOString(),
      status: "closed" as const
    };

    // Save to global history
    const savedHistory = localStorage.getItem(STORAGE_SHIFTS_HISTORY_KEY);
    const history = savedHistory ? JSON.parse(savedHistory) : [];
    
    // Convert to compatible layout view record
    const historyRecord = {
      id: closedShift.id,
      cashierName: closedShift.staffName,
      openedAt: new Date(closedShift.openedAt).toLocaleString(),
      closedAt: new Date(closedShift.closedAt).toLocaleString(),
      startingCash: 0,
      expectedCash: 0,
      actualCash: 0,
      variance: 0,
      cardPayments: 0,
      totalSales: closedShift.itemsPrepared, // use this to store items prepared count
      status: "closed" as const,
      role: "chef"
    };

    localStorage.setItem(STORAGE_SHIFTS_HISTORY_KEY, JSON.stringify([historyRecord, ...history]));
    localStorage.removeItem(STORAGE_CHEF_SHIFT_KEY);
    setActiveShift(null);
    toast.success(lang === "uz" ? "Smena yopildi. Kunlik hisobot saqlandi!" : "Shift closed. Daily summary saved!");
  };

  // Ticks for orders elapsed time
  useEffect(() => {
    if (!activeShift) return;

    const interval = setInterval(() => {
      setOrders((prevOrders) => {
        const updated = prevOrders.map((order) => {
          const start = new Date(order.createdAt).getTime();
          const elapsed = Math.floor((Date.now() - start) / 60000);
          return { ...order, elapsedMinutes: elapsed };
        });
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
        return updated;
      });
    }, 15000);

    return () => clearInterval(interval);
  }, [activeShift]);

  const playKitchenBell = () => {
    try {
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/911/911-84.wav");
      audio.volume = 0.4;
      audio.play();
    } catch {
      // autoplay block fallback
    }
  };

  const updateOrderStatus = (orderId: string, status: "pending" | "cooking" | "ready") => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));

    // If marked ready, increment chef itemsPrepared count
    if (status === "ready" && activeShift) {
      const targetOrder = orders.find(o => o.id === orderId);
      const itemsCount = targetOrder ? targetOrder.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
      const updatedShift = {
        ...activeShift,
        itemsPrepared: activeShift.itemsPrepared + itemsCount
      };
      setActiveShift(updatedShift);
      localStorage.setItem(STORAGE_CHEF_SHIFT_KEY, JSON.stringify(updatedShift));
    }

    toast.success(
      status === "cooking"
        ? (lang === "uz" ? "Taom tayyorlanmoqda..." : "Cooking started...")
        : (lang === "uz" ? "Taom tayyor! Ofitsiantga yuborildi." : "Food is ready! Notified waiter.")
    );
  };

  const toggleItemDone = (orderId: string, itemIndex: number) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const items = [...o.items];
        items[itemIndex] = { ...items[itemIndex], done: !items[itemIndex].done };
        return { ...o, items };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
  };

  const handleSimulateNewOrder = () => {
    const randomTables = [
      { id: 2, uz: "2-stol", en: "Table 2" },
      { id: 5, uz: "5-stol", en: "Table 5" },
      { id: 8, uz: "8-stol", en: "Table 8" }
    ];
    const selected = randomTables[Math.floor(Math.random() * randomTables.length)];
    const newOrder: KitchenOrder = {
      id: "order-" + Date.now(),
      tableId: selected.id,
      tableNameUz: selected.uz,
      tableNameEn: selected.en,
      items: [
        { nameUz: "Lag'mon", nameEn: "Lagman soup", quantity: 2, note: "Murchsiz bo'lsin" },
        { nameUz: "Ko'k choy", nameEn: "Green Tea", quantity: 1 }
      ],
      status: "pending",
      createdAt: new Date().toISOString(),
      elapsedMinutes: 0
    };

    const updated = [...orders, newOrder];
    setOrders(updated);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    if (soundEnabled) {
      playKitchenBell();
    }
    toast.success(lang === "uz" ? "Yangi buyurtma kelib tushdi! (Simulyatsiya)" : "New order simulation received!");
  };

  // Dish Statistics
  const getDishStats = () => {
    const stats: { [key: string]: number } = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const name = lang === "uz" ? item.nameUz : item.nameEn;
        stats[name] = (stats[name] || 0) + item.quantity;
      });
    });
    return Object.entries(stats);
  };

  // Undo ready order
  const handleUndoOrder = (orderId: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: "cooking" as const };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));

    // Decrement items count
    if (activeShift) {
      const targetOrder = orders.find(o => o.id === orderId);
      const itemsCount = targetOrder ? targetOrder.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
      const updatedShift = {
        ...activeShift,
        itemsPrepared: Math.max(0, activeShift.itemsPrepared - itemsCount)
      };
      setActiveShift(updatedShift);
      localStorage.setItem(STORAGE_CHEF_SHIFT_KEY, JSON.stringify(updatedShift));
    }

    toast.success(lang === "uz" ? "Buyurtma oshxonaga qaytarildi" : "Order returned to kitchen!");
  };

  const t = (uz: string, ru: string, en: string) => lang === "uz" ? uz : lang === "ru" ? ru : en;

  const activeOrdersList = orders.filter(o => o.status !== "ready");
  const readyOrdersList = orders.filter(o => o.status === "ready");

  // If shift is not opened, display shift opening panel overlay
  if (!activeShift) {
    return (
      <div style={{
        minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20
      }} className="page-enter">
        <div className="admin-card" style={{ maxWidth: 480, width: "100%", padding: 40, textAlign: "center" }}>
          <div style={{ display: "inline-flex", width: 80, height: 80, borderRadius: "50%", background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
            <HiClock style={{ fontSize: 38, color: "#ef4444" }} />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: "#fff", marginBottom: 12 }}>
            {t("Oshxona Smenasi Yopiq", "Смена кухни закрыта", "Kitchen Shift Closed")}
          </h2>
          <p style={{ color: "var(--text-deep-muted)", fontSize: 14, marginBottom: 32 }}>
            {t("Taom buyurtmalarini qabul qilish va boshqarish uchun ish smenangizni ochishingiz kerak.", "Для приема заказов на кухню необходимо открыть рабочую смену.", "You must open your work shift in order to receive and manage food orders.")}
          </p>
          <button onClick={handleOpenShift} className="btn-gold" style={{ width: "100%", padding: 14, fontSize: 15, justifyContent: "center" }}>
            <HiPlay /> {t("Smenani Ochish (Ishni Boshlash)", "Открыть Смену", "Open Shift (Start Work)")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      {/* Shift status header bar */}
      <div className="glass" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "12px 24px", borderRadius: 12, marginBottom: 28,
        border: "1px solid rgba(34, 197, 94, 0.2)", background: "rgba(34, 197, 94, 0.04)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 10px #22c55e" }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>
            🟢 {t("Smena faol", "Смена активна", "Active Shift")}
          </span>
          <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
            | {t("Ochilgan vaqti", "Открыта", "Opened at")}: {new Date(activeShift.openedAt).toLocaleTimeString()}
          </span>
          <span style={{ color: "var(--gold)", fontSize: 13, fontWeight: 600 }}>
            | {t("Tayyorlangan taomlar", "Приготовлено блюд", "Meals cooked")}: {activeShift.itemsPrepared}
          </span>
        </div>
        <button
          onClick={handleCloseShift}
          className="btn-outline"
          style={{ borderColor: "#ef4444", color: "#ef4444", padding: "6px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}
        >
          <HiStop /> {t("Smenani yopish", "Закрыть смену", "Close Shift")}
        </button>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif", display: "flex", alignItems: "center", gap: 10 }}>
            <HiFire style={{ color: "#ef4444" }} /> {t("👨‍🍳 Oshxona Monitör (KDS)", "👨‍🍳 Кухонный Монитор (KDS)", "👨‍🍳 Kitchen Display System")}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            {t("Oshxona uchun buyurtmalarni real-vaqtda tayyorlash va holatini boshqarish monitori", "Экран реального времени для приготовления и контроля заказов на кухне", "Real-time kitchen order tracking and preparation display screen")}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={handleSimulateNewOrder}
            className="btn-outline"
            style={{ borderColor: "var(--gold)", color: "var(--gold)", padding: "8px 16px" }}
          >
            <HiPlay /> {t("Simulyatsiya", "Имитировать заказ", "Simulate Order")}
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="glass"
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 8,
              border: "1px solid var(--border-color)", cursor: "pointer", color: soundEnabled ? "var(--gold)" : "var(--text-deep-muted)"
            }}
          >
            {soundEnabled ? <HiVolumeUp /> : <HiVolumeOff />}
            <span style={{ fontSize: 12 }}>{soundEnabled ? "Sound On" : "Sound Off"}</span>
          </button>
        </div>
      </div>

      {/* Dish Statistics Quick Info */}
      <div className="admin-card" style={{ marginBottom: 28, padding: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--gold)", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <HiClipboardList /> {t("Bugun tayyorlanayotgan jami taomlar soni", "Всего блюд в процессе сегодня", "Total Dishes Currently in Preparation")}
        </h3>
        {getDishStats().length === 0 ? (
          <span style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>{t("Hozircha buyurtma yo'q", "Нет заказов", "No active items")}</span>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {getDishStats().map(([name, qty]) => (
              <span key={name} style={{
                background: "rgba(212,165,116,0.08)",
                border: "1px solid rgba(212,165,116,0.15)",
                color: "#fff",
                fontSize: 12,
                padding: "4px 10px",
                borderRadius: 20,
                fontWeight: 600
              }}>
                {name}: <span style={{ color: "var(--gold)" }}>{qty}x</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Cooking stages grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginBottom: 40 }}>
        {activeOrdersList.map((order) => {
          const isWarning = order.elapsedMinutes >= 12;
          const isDanger = order.elapsedMinutes >= 20;
          return (
            <div key={order.id} className="admin-card animate-scale-in" style={{
              borderLeft: order.status === "cooking" ? "4px solid #3b82f6" : "4px solid #ef4444",
              display: "flex", flexDirection: "column", justifyContent: "space-between",
              boxShadow: isDanger ? "0 4px 20px rgba(239, 68, 68, 0.2)" : isWarning ? "0 4px 15px rgba(245, 158, 11, 0.1)" : "none"
            }}>
              <div>
                {/* Card Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <span style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>
                    🪑 {lang === "uz" ? order.tableNameUz : order.tableNameEn}
                  </span>
                  <span style={{
                    display: "flex", alignItems: "center", gap: 6,
                    color: isDanger ? "#ef4444" : isWarning ? "#f59e0b" : "var(--text-muted)",
                    fontSize: 13, fontWeight: (isWarning || isDanger) ? 700 : 500
                  }}>
                    <HiClock /> {order.elapsedMinutes} min {isDanger ? "🚨" : isWarning ? "⚠️" : ""}
                  </span>
                </div>

                {/* Items List */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      onClick={() => toggleItemDone(order.id, index)}
                      style={{
                        display: "flex", gap: 12, alignItems: "flex-start",
                        cursor: "pointer", opacity: item.done ? 0.4 : 1,
                        textDecoration: item.done ? "line-through" : "none",
                        padding: "8px", borderRadius: 8,
                        background: item.done ? "transparent" : "rgba(255,255,255,0.02)",
                        transition: "all 0.15s"
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={!!item.done}
                        onChange={() => {}} // handled by div click
                        style={{ marginTop: 4, accentColor: "var(--gold)" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>
                          {item.quantity}x {lang === "uz" ? item.nameUz : item.nameEn}
                        </div>
                        {item.note && (
                          <div style={{ color: "#ef4444", fontSize: 12, marginTop: 2, fontWeight: 600 }}>
                            ✍️ {item.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8, borderTop: "1px solid var(--border-color)", paddingTop: 14 }}>
                {order.status === "pending" ? (
                  <button
                    onClick={() => updateOrderStatus(order.id, "cooking")}
                    className="btn-gold"
                    style={{ padding: 10, fontSize: 13, justifyContent: "center" }}
                  >
                    🔥 {t("Tayyorlashni Boshlash", "Начать готовить", "Start Cooking")}
                  </button>
                ) : (
                  <button
                    onClick={() => updateOrderStatus(order.id, "ready")}
                    className="btn-gold"
                    style={{ padding: 10, fontSize: 13, justifyContent: "center", background: "#22c55e", borderColor: "#22c55e", color: "#000" }}
                  >
                    <HiCheckCircle /> {t("Tayyor", "Готово", "Ready & Serve")}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {activeOrdersList.length === 0 && (
          <div className="admin-card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 50 }}>🍔</div>
            <h3 style={{ color: "var(--foreground)", fontSize: 18, marginTop: 12 }}>
              {t("Faol buyurtmalar mavjud emas", "Активных заказов нет", "No active kitchen orders")}
            </h3>
            <p style={{ color: "var(--text-deep-muted)", fontSize: 13, marginTop: 4 }}>
              {t("Barcha taomlar muvaffaqiyatli tayyorlandi", "Все блюда успешно приготовлены", "All orders cooked and served")}
            </p>
          </div>
        )}
      </div>

      {/* Section: History of completed ready orders */}
      {readyOrdersList.length > 0 && (
        <div className="admin-card">
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>
            🕒 {t("Yaqinda tayyor bo'lganlar tarixi (Undo ruxsati bilan)", "История готовых блюд", "Recently Completed Orders (With Undo)")}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {readyOrdersList.map(order => (
              <div key={order.id} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px", borderRadius: 10, background: "rgba(255,255,255,0.02)",
                border: "1px solid var(--border-color)"
              }}>
                <div>
                  <span style={{ fontWeight: 600, color: "var(--gold)", marginRight: 10 }}>
                    🪑 {lang === "uz" ? order.tableNameUz : order.tableNameEn}
                  </span>
                  <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>
                    {order.items.map(i => `${i.quantity}x ${lang === "uz" ? i.nameUz : i.nameEn}`).join(", ")}
                  </span>
                </div>
                <button
                  onClick={() => handleUndoOrder(order.id)}
                  className="btn-outline"
                  style={{ fontSize: 12, padding: "5px 12px", display: "flex", alignItems: "center", gap: 4 }}
                >
                  <HiRefresh /> {t("Oshxonaga qaytarish", "Вернуть", "Undo")}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
