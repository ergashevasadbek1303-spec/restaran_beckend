"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiClipboardList, HiBell, HiCheckCircle, HiPlus, HiTrash, HiCurrencyDollar, HiOutlineLocationMarker, HiVolumeUp, HiTrendingUp, HiClock, HiPlay, HiStop, HiX, HiCheck } from "react-icons/hi";
import toast from "react-hot-toast";

interface MenuItem {
  id: string;
  nameUz: string;
  nameEn: string;
  price: number;
}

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

interface WaiterShift {
  id: string;
  staffName: string;
  role: "waiter";
  openedAt: string;
  closedAt: string | null;
  status: "open" | "closed";
  startingCash: number;
  totalSales: number;
  cardPayments: number;
  expectedCash: number;
}

const STORAGE_ORDERS_KEY = "osio_active_orders";
const STORAGE_WAITER_SHIFT_KEY = "osio_waiter_active_shift";
const STORAGE_SHIFTS_HISTORY_KEY = "osio_shifts_history";

export default function WaiterPage() {
  const { lang } = useLanguage();
  
  // Storage states
  const [activeOrders, setActiveOrders] = useState<KitchenOrder[]>([]);
  const [activeShift, setActiveShift] = useState<WaiterShift | null>(null);

  // Menu items for quick select
  const menuItems: MenuItem[] = [
    { id: "m1", nameUz: "Palov (Osh)", nameEn: "Special Plov", price: 35000 },
    { id: "m2", nameUz: "Qo'y go'shtidan kabob", nameEn: "Mutton Kebab", price: 20000 },
    { id: "m3", nameUz: "Somsa", nameEn: "Samsa", price: 10000 },
    { id: "m4", nameUz: "Lag'mon", nameEn: "Lagman Soup", price: 28000 },
    { id: "m5", nameUz: "Achichuq salati", nameEn: "Achichuq Salad", price: 12000 },
    { id: "m6", nameUz: "Ko'k choy", nameEn: "Green Tea", price: 5000 },
  ];

  // Form states
  const [selectedTable, setSelectedTable] = useState("1");
  const [orderCart, setOrderCart] = useState<{ menuItemId: string; quantity: number; note: string }[]>([]);
  
  // Active call requests
  const [callAlerts, setCallAlerts] = useState<{ id: string; tableUz: string; tableEn: string; type: string }[]>([
    { id: "call-1", tableUz: "5-stol", tableEn: "Table 5", type: "Ofitsiant chaqirmoqda" },
    { id: "call-2", tableUz: "8-stol", tableEn: "Table 8", type: "Hisobni so'ramoqda" }
  ]);

  // Shift opening values
  const [startingCashInput, setStartingCashInput] = useState("500000");

  // Shift closing modal states
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeActualCash, setCloseActualCash] = useState("");
  const [closeCardPayments, setCloseCardPayments] = useState("0");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (saved) {
      setActiveOrders(JSON.parse(saved));
    }
    const savedShift = localStorage.getItem(STORAGE_WAITER_SHIFT_KEY);
    if (savedShift) {
      setActiveShift(JSON.parse(savedShift));
    }
  }, []);

  // Listen for storage events
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_ORDERS_KEY && e.newValue) {
        setActiveOrders(JSON.parse(e.newValue));
      }
      if (e.key === STORAGE_WAITER_SHIFT_KEY) {
        setActiveShift(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const saveOrdersState = (updated: KitchenOrder[]) => {
    setActiveOrders(updated);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
  };

  // Open Shift
  const handleOpenShift = (e: React.FormEvent) => {
    e.preventDefault();
    const cash = Number(startingCashInput) || 0;
    const newShift: WaiterShift = {
      id: "waiter-shift-" + Date.now(),
      staffName: "Waiter (Ofitsiant)",
      role: "waiter",
      openedAt: new Date().toISOString(),
      closedAt: null,
      status: "open",
      startingCash: cash,
      totalSales: 0,
      cardPayments: 0,
      expectedCash: cash
    };

    setActiveShift(newShift);
    localStorage.setItem(STORAGE_WAITER_SHIFT_KEY, JSON.stringify(newShift));
    toast.success(lang === "uz" ? "Smena ochildi! Buyurtma olishingiz mumkin." : "Shift opened! You can start taking orders.");
  };

  // Close Shift
  const handleCloseShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;

    const actual = Number(closeActualCash);
    const card = Number(closeCardPayments) || 0;
    const closedShift = {
      ...activeShift,
      closedAt: new Date().toISOString(),
      status: "closed" as const,
      cardPayments: card,
      expectedCash: activeShift.startingCash + activeShift.totalSales - card
    };

    const variance = actual - closedShift.expectedCash;

    // Save to global history
    const savedHistory = localStorage.getItem(STORAGE_SHIFTS_HISTORY_KEY);
    const history = savedHistory ? JSON.parse(savedHistory) : [];

    const historyRecord = {
      id: closedShift.id,
      cashierName: closedShift.staffName,
      openedAt: new Date(closedShift.openedAt).toLocaleString(),
      closedAt: new Date(closedShift.closedAt).toLocaleString(),
      startingCash: closedShift.startingCash,
      expectedCash: closedShift.expectedCash,
      actualCash: actual,
      variance: variance,
      cardPayments: card,
      totalSales: closedShift.totalSales,
      status: "closed" as const,
      role: "waiter"
    };

    localStorage.setItem(STORAGE_SHIFTS_HISTORY_KEY, JSON.stringify([historyRecord, ...history]));
    localStorage.removeItem(STORAGE_WAITER_SHIFT_KEY);
    setActiveShift(null);
    setShowCloseModal(false);
    setCloseActualCash("");
    setCloseCardPayments("0");
    toast.success(lang === "uz" ? "Smena muvaffaqiyatli yopildi!" : "Shift successfully closed!");
  };

  // Add to cart
  const handleAddToCart = (itemId: string) => {
    const existing = orderCart.find(c => c.menuItemId === itemId);
    if (existing) {
      setOrderCart(orderCart.map(c => c.menuItemId === itemId ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setOrderCart([...orderCart, { menuItemId: itemId, quantity: 1, note: "" }]);
    }
  };

  const handleRemoveFromCart = (itemId: string) => {
    setOrderCart(orderCart.filter(c => c.menuItemId !== itemId));
  };

  const handleUpdateNote = (itemId: string, note: string) => {
    setOrderCart(orderCart.map(c => c.menuItemId === itemId ? { ...c, note } : c));
  };

  const handleSendToKitchen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    if (orderCart.length === 0) {
      toast.error(lang === "uz" ? "Savat bo'sh. Mahsulot qo'shing!" : "Cart is empty!");
      return;
    }

    const tableNum = Number(selectedTable);
    const newItems: OrderItem[] = orderCart.map(cart => {
      const original = menuItems.find(m => m.id === cart.menuItemId);
      return {
        nameUz: original?.nameUz || "",
        nameEn: original?.nameEn || "",
        quantity: cart.quantity,
        note: cart.note || undefined
      };
    });

    const newOrder: KitchenOrder = {
      id: "order-" + Date.now(),
      tableId: tableNum,
      tableNameUz: `${tableNum}-stol`,
      tableNameEn: `Table ${tableNum}`,
      items: newItems,
      status: "pending",
      createdAt: new Date().toISOString(),
      elapsedMinutes: 0
    };

    // Calculate total cost of order
    const orderCost = newItems.reduce((sum, item) => {
      const original = menuItems.find(m => m.nameUz === item.nameUz || m.nameEn === item.nameEn);
      return sum + (original?.price || 0) * item.quantity;
    }, 0);

    const updated = [...activeOrders, newOrder];
    saveOrdersState(updated);

    // Update active shift sales count
    const updatedShift: WaiterShift = {
      ...activeShift,
      totalSales: activeShift.totalSales + orderCost,
      expectedCash: activeShift.expectedCash + orderCost
    };
    setActiveShift(updatedShift);
    localStorage.setItem(STORAGE_WAITER_SHIFT_KEY, JSON.stringify(updatedShift));

    toast.success(lang === "uz" ? "Buyurtma oshxonaga yuborildi!" : "Order sent to kitchen!");
    setOrderCart([]);
  };

  // Calculate order price sum
  const getOrderTotalSum = (order: KitchenOrder) => {
    return order.items.reduce((sum, item) => {
      const original = menuItems.find(m => m.nameUz === item.nameUz || m.nameEn === item.nameEn);
      return sum + (original?.price || 20000) * item.quantity;
    }, 0);
  };

  const handleMarkServed = (orderId: string) => {
    const updated = activeOrders.filter(o => o.id !== orderId);
    saveOrdersState(updated);
    toast.success(lang === "uz" ? "Buyurtma mehmonlarga yetkazildi!" : "Order served to guests!");
  };

  const handleDismissCall = (id: string) => {
    setCallAlerts(callAlerts.filter(c => c.id !== id));
    toast.success(lang === "uz" ? "Chaqiruv hal etildi" : "Call handled");
  };

  // Helper to determine table status
  const getTableStatus = (tableNum: number) => {
    const isCalling = callAlerts.some(a => a.tableUz.includes(String(tableNum)) || a.tableEn.includes(String(tableNum)));
    if (isCalling) return "calling";
    
    const ordersForTable = activeOrders.filter(o => o.tableId === tableNum);
    if (ordersForTable.some(o => o.status === "ready")) return "ready";
    if (ordersForTable.some(o => o.status === "cooking" || o.status === "pending")) return "busy";
    
    return "free";
  };

  const t = (uz: string, ru: string, en: string) => lang === "uz" ? uz : lang === "ru" ? ru : en;

  // Active cooking orders list
  const cookingOrdersList = activeOrders.filter(o => o.status !== "ready");

  // If shift is not open, render shift opening blocker
  if (!activeShift) {
    return (
      <div style={{
        minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20
      }} className="page-enter">
        <form onSubmit={handleOpenShift} className="admin-card" style={{ maxWidth: 480, width: "100%", padding: 40 }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{ display: "inline-flex", width: 80, height: 80, borderRadius: "50%", background: "rgba(212,165,116,0.08)", border: "1px solid rgba(212,165,116,0.2)", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <HiClock style={{ fontSize: 38, color: "var(--gold)" }} />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: "#fff" }}>
              {t("Ofitsiant Smenasi Yopiq", "Смена официанта закрыта", "Waiter Shift Closed")}
            </h2>
            <p style={{ color: "var(--text-deep-muted)", fontSize: 13, marginTop: 6 }}>
              {t("Buyurtmalarni yuborish va stollarga xizmat ko'rsatish uchun yangi smena oching.", "Откройте новую смену для приема заказов и обслуживания столов.", "Open a new shift to start placing orders and serving tables.")}
            </p>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase" }}>
              💵 {t("Boshlang'ich pul (Kassa)", "Начальная касса", "Starting Cash (Drawer)")}
            </label>
            <input
              type="number"
              className="input-field"
              value={startingCashInput}
              onChange={(e) => setStartingCashInput(e.target.value)}
              required
              style={{ fontSize: 16, textAlign: "center" }}
            />
          </div>

          <button type="submit" className="btn-gold" style={{ width: "100%", padding: 14, fontSize: 15, justifyContent: "center" }}>
            <HiPlay /> {t("Smenani Ochish", "Открыть смену", "Open Active Shift")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="page-enter">
      {/* Shift status header bar */}
      <div className="glass" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "12px 24px", borderRadius: 12, marginBottom: 28,
        border: "1px solid rgba(212, 165, 116, 0.3)", background: "rgba(212, 165, 116, 0.05)",
        flexWrap: "wrap", gap: 12
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--gold)", boxShadow: "0 0 10px var(--gold)" }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>
            🟢 {t("Smena faol", "Смена активна", "Active Shift")}
          </span>
          <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
            | {t("Ochilgan", "Открыта", "Opened")}: {new Date(activeShift.openedAt).toLocaleTimeString()}
          </span>
          <span style={{ color: "#fff", fontSize: 13 }}>
            | {t("Boshlang'ich", "Начальная", "Start")}: {activeShift.startingCash.toLocaleString()} UZS
          </span>
          <span style={{ color: "var(--gold)", fontSize: 13, fontWeight: 600 }}>
            | {t("Kutilayotgan", "Ожидаемая", "Expected")}: {activeShift.expectedCash.toLocaleString()} UZS
          </span>
        </div>
        <button
          onClick={() => setShowCloseModal(true)}
          className="btn-outline"
          style={{ borderColor: "#ef4444", color: "#ef4444", padding: "6px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}
        >
          <HiStop /> {t("Smenani yopish", "Закрыть смену", "Close Shift")}
        </button>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif", display: "flex", alignItems: "center", gap: 10 }}>
          <HiClipboardList style={{ color: "var(--gold)" }} /> {t("📋 Ofitsiant Xizmat Monitör", "📋 Экран Официанта", "📋 Waiter Service Dashboard")}
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
          {t("Buyurtma yuborish, tayyor bo'lgan taomlarni stollarga yetkazish va chaqiruvlarni boshqarish", "Отправка заказов, доставка готовых блюд к столам и управление вызовами", "Place new orders, deliver ready meals to tables, and manage guest call alerts")}
        </p>
      </div>

      {/* Statistics Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 28 }}>
        <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16, padding: 18 }}>
          <div style={{ background: "rgba(34,197,94,0.1)", borderRadius: 12, padding: 12, color: "#22c55e" }}>
            <HiTrendingUp style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>{t("Shift buyurtmalari", "Заказы за смену", "Shift Sales Sum")}</div>
            <div style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginTop: 2 }}>{activeShift.totalSales.toLocaleString("uz-UZ")} UZS</div>
          </div>
        </div>

        <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16, padding: 18 }}>
          <div style={{ background: "rgba(212,165,116,0.1)", borderRadius: 12, padding: 12, color: "var(--gold)" }}>
            <HiCurrencyDollar style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>{t("Xizmat haqi (10%)", "Чаевые (10%)", "Estimated Tip (10%)")}</div>
            <div style={{ color: "var(--gold)", fontSize: 18, fontWeight: 700, marginTop: 2 }}>{Math.floor(activeShift.totalSales * 0.1).toLocaleString("uz-UZ")} UZS</div>
          </div>
        </div>

        <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16, padding: 18 }}>
          <div style={{ background: "rgba(59,130,246,0.1)", borderRadius: 12, padding: 12, color: "#3b82f6" }}>
            <HiOutlineLocationMarker style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>{t("Faol stollar", "Активные столы", "Active Tables")}</div>
            <div style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginTop: 2 }}>
              {Array.from({ length: 12 }).filter((_, i) => getTableStatus(i + 1) !== "free").length} / 12
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Table Layout Map */}
      <div className="admin-card" style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>
          🗺️ {t("Restoran Stollar Xaritasi (Tanlash uchun bosing)", "Карта столов (нажмите для выбора)", "Restaurant Table Layout Map (Click to select)")}
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }} className="responsive-grid-3">
          {Array.from({ length: 12 }).map((_, i) => {
            const tableNum = i + 1;
            const status = getTableStatus(tableNum);
            let bgColor = "rgba(255,255,255,0.02)";
            let borderColor = "var(--border-color)";
            let textColor = "#fff";
            let statusLabel = t("Bo'sh", "Свободен", "Free");

            if (status === "calling") {
              bgColor = "rgba(245,158,11,0.15)";
              borderColor = "#f59e0b";
              textColor = "#f59e0b";
              statusLabel = "🚨 " + t("Chaqiruv", "Вызов", "Calling");
            } else if (status === "ready") {
              bgColor = "rgba(34,197,94,0.15)";
              borderColor = "#22c55e";
              textColor = "#22c55e";
              statusLabel = "🟢 " + t("Tayyor", "Готово", "Ready");
            } else if (status === "busy") {
              bgColor = "rgba(59,130,246,0.1)";
              borderColor = "#3b82f6";
              textColor = "#3b82f6";
              statusLabel = "⏳ " + t("Kutilmoqda", "Готовится", "Preparing");
            }

            return (
              <div
                key={tableNum}
                onClick={() => setSelectedTable(String(tableNum))}
                style={{
                  background: bgColor,
                  border: `2px solid ${borderColor}`,
                  borderRadius: 12,
                  padding: "14px 10px",
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: selectedTable === String(tableNum) ? "0 0 12px rgba(212,165,116,0.4)" : "none",
                  transform: selectedTable === String(tableNum) ? "scale(1.05)" : "scale(1)",
                  outline: selectedTable === String(tableNum) ? "2px solid var(--gold)" : "none"
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 700, color: textColor }}>
                  {tableNum}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                  {statusLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 28, alignItems: "start" }} className="responsive-grid-2">
        
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          
          {/* Ready to Serve */}
          <div className="admin-card">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", marginBottom: 16, borderBottom: "1px solid var(--border-color)", paddingBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
              🟢 {t("Oshxonadan tayyor bo'lganlar", "Готовы к подаче", "Ready to Serve")}
            </h3>

            {activeOrders.filter(o => o.status === "ready").length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: "var(--text-deep-muted)", fontSize: 13 }}>
                {t("Tayyor taomlar yo'q", "Нет готовых блюд", "No meals ready to serve")}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {activeOrders.filter(o => o.status === "ready").map((order) => (
                  <div key={order.id} style={{
                    background: "rgba(34,197,94,0.06)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    borderRadius: 12,
                    padding: 16,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#fff", fontSize: 15 }}>
                        🪑 {lang === "uz" ? order.tableNameUz : order.tableNameEn}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 4 }}>
                        {order.items.map((i, idx) => `${i.quantity}x ${lang === "uz" ? i.nameUz : i.nameEn}`).join(", ")}
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkServed(order.id)}
                      className="btn-gold"
                      style={{ background: "#22c55e", borderColor: "#22c55e", color: "#000", padding: "8px 14px", fontSize: 12 }}
                    >
                      <HiCheckCircle /> {t("Yetkazildi", "Подано", "Mark Served")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* New Order Form */}
          <form onSubmit={handleSendToKitchen} className="admin-card">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", marginBottom: 20 }}>
              ➕ {t("Yangi Buyurtma Olish", "Новый Заказ", "New Table Order")}
            </h3>

            {/* Select Table */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                {t("Tanlangan Stol", "Выбранный Стол", "Selected Table")}
              </label>
              <select
                className="input-field"
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                style={{ width: "100%", background: "var(--background)", color: "#fff" }}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}-{lang === "uz" ? "stol" : "table"}
                  </option>
                ))}
              </select>
            </div>

            {/* Menu select */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 8 }}>
                {t("Taomlar ro'yxati (savatga qo'shish uchun bosing)", "Список блюд (нажмите для добавления)", "Menu Items (click to add)")}
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
                {menuItems.map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleAddToCart(item.id)}
                    className="glass glass-hover"
                    style={{ padding: 10, borderRadius: 8, cursor: "pointer", fontSize: 12, border: "1px solid var(--border-color)", textAlign: "center" }}
                  >
                    <div style={{ fontWeight: 600, color: "#fff" }}>{lang === "uz" ? item.nameUz : item.nameEn}</div>
                    <div style={{ color: "var(--gold)", marginTop: 4 }}>{item.price.toLocaleString("uz-UZ")} UZS</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart display */}
            {orderCart.length > 0 && (
              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid var(--border-color)" }}>
                <h4 style={{ color: "#fff", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🛒 Savatcha</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {orderCart.map(cart => {
                    const original = menuItems.find(m => m.id === cart.menuItemId);
                    if (!original) return null;
                    return (
                      <div key={cart.menuItemId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>
                            {cart.quantity}x {lang === "uz" ? original.nameUz : original.nameEn}
                          </div>
                          <input
                            placeholder="E.g. Piyozsiz"
                            value={cart.note}
                            onChange={(e) => handleUpdateNote(cart.menuItemId, e.target.value)}
                            style={{ background: "transparent", border: "none", borderBottom: "1px dashed rgba(255,255,255,0.2)", fontSize: 11, color: "#ef4444", width: "90%", outline: "none", marginTop: 4 }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromCart(cart.menuItemId)}
                          style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16 }}
                        >
                          <HiTrash />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button type="submit" className="btn-gold" style={{ padding: 12, fontSize: 14, justifyContent: "center", width: "100%" }}>
              <HiPlus /> {t("Oshxonaga Yuborish", "Отправить на кухню", "Send to Kitchen")}
            </button>
          </form>
        </div>

        {/* Right column: Active Callings & cooking queue */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          
          {/* Active Callings */}
          <div className="admin-card">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <HiBell style={{ color: "#f59e0b" }} /> {t("Stol Chaqiruvlari", "Вызовы столов", "Table Service Calls")}
            </h3>

            {callAlerts.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: "var(--text-deep-muted)", fontSize: 13 }}>
                {t("Faol chaqiruvlar yo'q", "Нет активных вызовов", "No active guest calls")}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {callAlerts.map(alert => (
                  <div key={alert.id} style={{
                    background: "rgba(245,158,11,0.06)",
                    border: "1px solid rgba(245,158,11,0.2)",
                    borderRadius: 12,
                    padding: 16,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#fff", fontSize: 14 }}>
                        🚨 {lang === "uz" ? alert.tableUz : alert.tableEn}
                      </div>
                      <div style={{ color: "#f59e0b", fontSize: 12, marginTop: 2 }}>
                        {alert.type}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDismissCall(alert.id)}
                      className="btn-outline"
                      style={{ borderColor: "#f59e0b", color: "#f59e0b", padding: "6px 12px", fontSize: 11 }}
                    >
                      {t("Bordim", "Принято", "Handled")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Currently Cooking Queue */}
          <div className="admin-card">
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>
              ⏳ {t("Oshxonada tayyorlanayotganlar", "Готовится на кухне", "Currently Cooking Queue")}
            </h3>
            {cookingOrdersList.length === 0 ? (
              <div style={{ textAlign: "center", padding: 20, color: "var(--text-deep-muted)", fontSize: 13 }}>
                {t("Oshxonada faol taom yo'q", "На кухне ничего не готовится", "No active items in the kitchen")}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {cookingOrdersList.map(order => (
                  <div key={order.id} style={{
                    padding: 12, borderRadius: 10, background: "rgba(255,255,255,0.02)",
                    border: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
                        🪑 {lang === "uz" ? order.tableNameUz : order.tableNameEn}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                        {order.items.map(i => `${i.quantity}x ${lang === "uz" ? i.nameUz : i.nameEn}`).join(", ")}
                      </div>
                    </div>
                    <span style={{
                      fontSize: 11, padding: "3px 8px", borderRadius: 12,
                      background: order.status === "cooking" ? "rgba(59,130,246,0.15)" : "rgba(239,68,68,0.15)",
                      color: order.status === "cooking" ? "#3b82f6" : "#ef4444"
                    }}>
                      {order.status === "cooking" ? t("Pishmoqda", "Готовится", "Cooking") : t("Kutilmoqda", "В очереди", "Pending")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Smenani yopish confirmation modal (Pop-up screen style) */}
      {showCloseModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
          backdropFilter: "blur(8px)", display: "flex", alignItems: "center",
          justifyContent: "center", zIndex: 100, animation: "fadeIn 0.2s ease"
        }}>
          <form onSubmit={handleCloseShiftSubmit} className="admin-card animate-scale-in" style={{
            maxWidth: 440, width: "90%", padding: 32, border: "1px solid rgba(239, 68, 68, 0.3)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>
                🔒 {t("Smenani Yakunlash", "Закрытие смены", "End Waiter Shift")}
              </h3>
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 20 }}
              >
                <HiX />
              </button>
            </div>

            <div style={{ background: "rgba(255,255,255,0.03)", padding: 16, borderRadius: 10, marginBottom: 20, fontSize: 13, border: "1px solid var(--border-color)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Boshlang'ich kassa", "Начальная касса", "Starting cash")}:</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{activeShift.startingCash.toLocaleString()} UZS</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "var(--text-muted)" }}>{t("Smena sotuvlari", "Продажи", "Sales Total")}:</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{activeShift.totalSales.toLocaleString()} UZS</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed rgba(255,255,255,0.1)", paddingTop: 6 }}>
                <span style={{ color: "var(--gold)", fontWeight: 600 }}>{t("Kutilayotgan jami summa", "Итого ожидается", "Total Expected")}:</span>
                <span style={{ color: "var(--gold)", fontWeight: 700 }}>{activeShift.expectedCash.toLocaleString()} UZS</span>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                💵 {t("Haqiqiy naqd pul (kassadagi)", "Фактическая наличка", "Actual Cash In Hand")}
              </label>
              <input
                type="number"
                className="input-field"
                required
                value={closeActualCash}
                onChange={(e) => setCloseActualCash(e.target.value)}
                placeholder="E.g. 1250000"
                style={{ fontSize: 15 }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                💳 {t("Karta orqali olingan to'lovlar", "Карточные платежи", "Card / Terminal Payments")}
              </label>
              <input
                type="number"
                className="input-field"
                required
                value={closeCardPayments}
                onChange={(e) => setCloseCardPayments(e.target.value)}
                placeholder="E.g. 400000"
                style={{ fontSize: 15 }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="submit"
                className="btn-gold"
                style={{ flex: 1, padding: 12, background: "#ef4444", borderColor: "#ef4444", color: "#fff", justifyContent: "center" }}
              >
                <HiCheck /> {t("Smenani Yopish", "Закрыть", "Close Shift")}
              </button>
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                className="btn-outline"
                style={{ flex: 1, padding: 12, justifyContent: "center" }}
              >
                {t("Orqaga", "Отмена", "Cancel")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
