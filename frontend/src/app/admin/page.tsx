"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { 
  HiCollection, HiTag, HiCalendar, HiMail, HiArrowRight, 
  HiTrendingUp, HiClock, HiPlus, HiDownload, HiVolumeUp, 
  HiVolumeOff, HiSearch, HiX 
} from "react-icons/hi";
import type { Reservation, Contact, Language } from "@/types";
import toast from "react-hot-toast";

const tableOptions = [
  { id: 1, nameUz: "1-stol (2 kishilik, Asosiy Zal)", nameRu: "1-стол (2-местный, Главный Зал)", nameEn: "Table 1 (2 guests, Main Hall)", capacity: 2 },
  { id: 2, nameUz: "2-stol (4 kishilik, Asosiy Zal)", nameRu: "2-стол (4-местный, Главный Зал)", nameEn: "Table 2 (4 guests, Main Hall)", capacity: 4 },
  { id: 3, nameUz: "3-stol (4 kishilik, Asosiy Zal)", nameRu: "3-стол (4-местный, Главный Зал)", nameEn: "Table 3 (4 guests, Main Hall)", capacity: 4 },
  { id: 4, nameUz: "4-stol (6 kishilik, Asosiy Zal)", nameRu: "4-стол (6-местный, Главный Зал)", nameEn: "Table 4 (6 guests, Main Hall)", capacity: 6 },
  { id: 5, nameUz: "5-stol (4 kishilik, Asosiy Zal)", nameRu: "5-стол (4-местный, Главный Зал)", nameEn: "Table 5 (4 guests, Main Hall)", capacity: 4 },
  { id: 6, nameUz: "6-stol (8 kishilik, Asosiy Zal)", nameRu: "6-стол (8-местный, Главный Зал)", nameEn: "Table 6 (8 guests, Main Hall)", capacity: 8 },
  { id: 7, nameUz: "7-stol (2 kishilik, Terrasa)", nameRu: "7-стол (2-местный, Терраса)", nameEn: "Table 7 (2 guests, Terrace)", capacity: 2 },
  { id: 8, nameUz: "8-stol (2 kishilik, Terrasa)", nameRu: "8-стол (2-местный, Терраса)", nameEn: "Table 8 (2 guests, Terrace)", capacity: 2 },
  { id: 9, nameUz: "9-stol (4 kishilik, Terrasa)", nameRu: "9-стол (4-местный, Терраса)", nameEn: "Table 9 (4 guests, Terrace)", capacity: 4 },
  { id: 10, nameUz: "10-stol (4 kishilik, Terrasa)", nameRu: "10-стол (4-местный, Терраса)", nameEn: "Table 10 (4 guests, Terrace)", capacity: 4 },
  { id: 11, nameUz: "11-stol (10 kishilik, VIP Xona)", nameRu: "11-стол (10-местный, VIP Комната)", nameEn: "Table 11 (10 guests, VIP Room)", capacity: 10 },
  { id: 12, nameUz: "12-stol (12 kishilik, VIP Xona)", nameRu: "12-стол (12-местный, VIP Комната)", nameEn: "Table 12 (12 guests, VIP Room)", capacity: 12 },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const [stats, setStats] = useState({ menu: 0, categories: 0, reservations: 0, unread: 0 });
  const [recentRes, setRecentRes] = useState<Reservation[]>([]);
  const [recentMsg, setRecentMsg] = useState<Contact[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Chart hover states
  const [hoveredResIndex, setHoveredResIndex] = useState<number | null>(null);
  const [hoveredSalesIndex, setHoveredSalesIndex] = useState<number | null>(null);

  // Premium Features States
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [prevResCount, setPrevResCount] = useState<number | null>(null);

  // Quick Add Form State
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [guestsCount, setGuestsCount] = useState(2);
  const [tableId, setTableId] = useState(0);
  const [specialRequests, setSpecialRequests] = useState("");
  const [saving, setSaving] = useState(false);

  // Premium interactive tabs & layout states
  const [activeTab, setActiveTab] = useState<"analytics" | "floorplan" | "waiters">("analytics");
  const [tablesList, setTablesList] = useState([
    { id: 1, nameUz: "1-stol", nameRu: "1-стол", nameEn: "Table 1", capacity: 2, zone: "main", status: "free", guest: "", bill: 0 },
    { id: 2, nameUz: "2-stol", nameRu: "2-стол", nameEn: "Table 2", capacity: 4, zone: "main", status: "occupied", guest: "Shaxzod Alimov", bill: 145000 },
    { id: 3, nameUz: "3-stol", nameRu: "3-стол", nameEn: "Table 3", capacity: 4, zone: "main", status: "free", guest: "", bill: 0 },
    { id: 4, nameUz: "4-stol", nameRu: "4-стол", nameEn: "Table 4", capacity: 6, zone: "main", status: "occupied", guest: "Dilnoza Karimova", bill: 280000 },
    { id: 5, nameUz: "5-stol", nameRu: "5-стол", nameEn: "Table 5", capacity: 4, zone: "main", status: "ordering", guest: "Bobur Mansurov", bill: 78000 },
    { id: 6, nameUz: "6-stol", nameRu: "6-стол", nameEn: "Table 6", capacity: 8, zone: "main", status: "free", guest: "", bill: 0 },
    { id: 7, nameUz: "7-stol", nameRu: "7-стол", nameEn: "Table 7", capacity: 2, zone: "terrace", status: "occupied", guest: "Akmal Xasanov", bill: 92000 },
    { id: 8, nameUz: "8-stol", nameRu: "8-стол", nameEn: "Table 8", capacity: 2, zone: "terrace", status: "free", guest: "", bill: 0 },
    { id: 9, nameUz: "9-stol", nameRu: "9-стол", nameEn: "Table 9", capacity: 4, zone: "terrace", status: "free", guest: "", bill: 0 },
    { id: 10, nameUz: "10-stol", nameRu: "10-стол", nameEn: "Table 10", capacity: 4, zone: "terrace", status: "occupied", guest: "Zarina Temurova", bill: 215000 },
    { id: 11, nameUz: "11-stol", nameRu: "11-стол", nameEn: "Table 11", capacity: 10, zone: "vip", status: "occupied", guest: "Oybek Turdiev", bill: 850000 },
    { id: 12, nameUz: "12-stol", nameRu: "12-стол", nameEn: "Table 12", capacity: 12, zone: "vip", status: "free", guest: "", bill: 0 },
  ]);
  const [selectedTableMap, setSelectedTableMap] = useState<typeof tablesList[0] | null>(null);

  const waiters = [
    { id: 1, name: "Jasur Mavlonov", level: "VIP Waiter", rating: 4.9, orders: 120, sales: 8400000, status: "online" },
    { id: 2, name: "Madina Rustamova", level: "Gold Waiter", rating: 4.8, orders: 94, sales: 5200000, status: "online" },
    { id: 3, name: "Asadbek Ergashev", level: "Gold Waiter", rating: 4.7, orders: 88, sales: 4800000, status: "busy" },
    { id: 4, name: "Sardor Alimov", level: "Silver Waiter", rating: 4.5, orders: 65, sales: 3100000, status: "online" },
    { id: 5, name: "Kamola Sharipova", level: "Silver Waiter", rating: 4.6, orders: 42, sales: 2000000, status: "offline" },
  ];

  // Initialize Sound Settings from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("admin_sound_alert");
    if (saved !== null) {
      setSoundEnabled(saved === "true");
    }
  }, []);

  const playAlert = () => {
    try {
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav");
      audio.volume = 0.35;
      audio.play();
    } catch {
      // Audio autoplay restrictions
    }
  };

  const reloadStats = () => {
    Promise.all([
      api.get("/menu/"), api.get("/categories/"), api.get("/reservations/"), api.get("/contacts/"),
    ]).then(([m, c, r, co]) => {
      setStats({ menu: m.data.length, categories: c.data.length, reservations: r.data.length, unread: co.data.filter((x: Contact) => !x.is_read).length });
      setRecentRes(r.data.slice(0, 5));
      setRecentMsg(co.data.slice(0, 5));
      setLoaded(true);
    }).catch(() => {
      // Demo mode fallback
      setStats({ menu: 12, categories: 4, reservations: 8, unread: 3 });
      setLoaded(true);
    });
  };

  // Poll database every 15 seconds to monitor new reservations
  useEffect(() => {
    reloadStats();
    const interval = setInterval(() => {
      api.get("/reservations/").then((r) => {
        setStats(prev => {
          // Play sound alert if reservations count increases
          if (loaded && prevResCount !== null && r.data.length > prevResCount) {
            if (soundEnabled) {
              playAlert();
            }
            toast(
              lang === "uz" ? "Yangi bron kelib tushdi!" : lang === "ru" ? "Поступило новое бронирование!" : "New reservation received!", 
              { icon: "🔔", duration: 4000 }
            );
          }
          setPrevResCount(r.data.length);
          return { ...prev, reservations: r.data.length };
        });
        setRecentRes(r.data.slice(0, 5));
      }).catch(() => {});
    }, 15000);

    return () => clearInterval(interval);
  }, [soundEnabled, loaded, prevResCount, lang]);

  // Initial Sync for Previous Reservations Count
  useEffect(() => {
    if (loaded && prevResCount === null) {
      setPrevResCount(stats.reservations);
    }
  }, [stats.reservations, loaded, prevResCount]);

  // Simulated Real-Time Push Notification
  const simulateNotification = (type: "booking" | "order") => {
    if (soundEnabled) {
      playAlert();
    }
    
    if (type === "booking") {
      toast.custom((t) => (
        <div style={{
          background: "linear-gradient(135deg, rgba(13,13,26,0.95), rgba(26,26,46,0.95))",
          border: "2px solid #d4a574",
          boxShadow: "0 10px 40px rgba(212,165,116,0.3)",
          borderRadius: 20,
          padding: 20,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          maxWidth: 360,
          width: "100%",
          animation: t.visible ? "scaleIn 0.3s ease" : "scaleOut 0.3s ease",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#d4a574", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
              🔔 {lang === "uz" ? "YANGI BRON" : lang === "ru" ? "НОВОЕ БРОНИРОВАНИЕ" : "NEW RESERVATION"}
            </span>
            <button onClick={() => toast.dismiss(t.id)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 16 }}><HiX /></button>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>Asadbek Ergashev</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>+998 90 123 45 67</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "8px 12px", fontSize: 13, border: "1px solid rgba(255,255,255,0.05)" }}>
            🗓️ {lang === "uz" ? "Bugun" : lang === "ru" ? "Сегодня" : "Today"} @ 19:30 • 👤 4 {lang === "uz" ? "kishi" : "guests"} • 🪑 {lang === "uz" ? "5-stol" : "Table 5"}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { toast.dismiss(t.id); toast.success(lang === "uz" ? "Bron tasdiqlandi" : "Booking Accepted"); }} style={{ flex: 1, background: "linear-gradient(135deg, #d4a574, #b28352)", border: "none", color: "#000", padding: "8px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {lang === "uz" ? "Tasdiqlash" : lang === "ru" ? "Подтвердить" : "Accept"}
            </button>
            <button onClick={() => toast.dismiss(t.id)} style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer" }}>
              {lang === "uz" ? "Rad etish" : lang === "ru" ? "Отклонить" : "Decline"}
            </button>
          </div>
        </div>
      ), { duration: 6000 });
    } else {
      toast.custom((t) => (
        <div style={{
          background: "linear-gradient(135deg, rgba(13,13,26,0.95), rgba(26,26,46,0.95))",
          border: "2px solid #22c55e",
          boxShadow: "0 10px 40px rgba(34,197,94,0.25)",
          borderRadius: 20,
          padding: 20,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          maxWidth: 360,
          width: "100%",
          animation: t.visible ? "scaleIn 0.3s ease" : "scaleOut 0.3s ease",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#22c55e", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
              🛒 {lang === "uz" ? "YANGI BUYURTMA" : lang === "ru" ? "НОВЫЙ ЗАКАЗ" : "NEW ORDER"}
            </span>
            <button onClick={() => toast.dismiss(t.id)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 16 }}><HiX /></button>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>{lang === "uz" ? "4-stol buyurtmasi" : "Table 4 Order"}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>{lang === "uz" ? "Ofitsiant: Jasur Mavlonov" : "Waiter: Jasur Mavlonov"}</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "8px 12px", fontSize: 13, border: "1px solid rgba(255,255,255,0.05)" }}>
            🍜 1x {lang === "uz" ? "Osh" : "Plov"} • 🍢 2x {lang === "uz" ? "Go'shtli Kabob" : "Beef Kebab"} • 🍹 1x {lang === "uz" ? "Ko'k choy" : "Green tea"}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: 8, paddingTop: 6, fontWeight: 700, color: "#22c55e", display: "flex", justifyContent: "space-between" }}>
              <span>{lang === "uz" ? "Jami:" : "Total:"}</span>
              <span>185,000 so'm</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { toast.dismiss(t.id); toast.success(lang === "uz" ? "Buyurtma oshxonaga yuborildi" : "Order sent to kitchen"); }} style={{ flex: 1, background: "linear-gradient(135deg, #22c55e, #10b981)", border: "none", color: "#000", padding: "8px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {lang === "uz" ? "Qabul qilish" : lang === "ru" ? "Принять" : "Accept"}
            </button>
            <button onClick={() => toast.dismiss(t.id)} style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer" }}>
              {lang === "uz" ? "Rad etish" : lang === "ru" ? "Отклонить" : "Decline"}
            </button>
          </div>
        </div>
      ), { duration: 6000 });
    }
  };

  // Toggle Sound Alert
  const toggleSound = () => {
    const newVal = !soundEnabled;
    setSoundEnabled(newVal);
    localStorage.setItem("admin_sound_alert", String(newVal));
    toast.success(
      newVal 
        ? (lang === "uz" ? "Tovushli xabar yoqildi" : lang === "ru" ? "Звуковое оповещение включено" : "Sound alert enabled")
        : (lang === "uz" ? "Tovushli xabar o'chirildi" : lang === "ru" ? "Звуковое оповещение выключено" : "Sound alert disabled")
    );
  };

  // Export to CSV Function
  const exportToCSV = async () => {
    try {
      const res = await api.get("/reservations/");
      const data = res.data as Reservation[];
      if (!data || data.length === 0) {
        toast.error(
          lang === "uz" ? "Eksport qilish uchun bronlar mavjud emas." : lang === "ru" ? "Нет бронирований для экспорта." : "No reservations available to export."
        );
        return;
      }
      
      const headers = [
        lang === "uz" ? "ID" : lang === "ru" ? "ID" : "ID",
        lang === "uz" ? "Mehmon ismi" : lang === "ru" ? "Имя гостя" : "Guest Name",
        lang === "uz" ? "Telefon" : lang === "ru" ? "Телефон" : "Phone",
        lang === "uz" ? "Email" : lang === "ru" ? "Email" : "Email",
        lang === "uz" ? "Sana" : lang === "ru" ? "Дата" : "Date",
        lang === "uz" ? "Vaqt" : lang === "ru" ? "Время" : "Time",
        lang === "uz" ? "Mehmonlar soni" : lang === "ru" ? "Кол-во гостей" : "Guests Count",
        lang === "uz" ? "Status" : lang === "ru" ? "Статус" : "Status",
        lang === "uz" ? "Yaratilgan vaqti" : lang === "ru" ? "Дата создания" : "Created At"
      ];
      
      const rows = data.map(r => [
        r.id,
        `"${r.guest_name.replace(/"/g, '""')}"`,
        `"${r.phone}"`,
        `"${r.email || ''}"`,
        r.date,
        r.time,
        r.guests_count,
        r.status,
        r.created_at
      ]);
      
      const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `osio_reservations_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(
        lang === "uz" ? "Bronlar ro'yxati CSV shaklida yuklab olindi!" : lang === "ru" ? "Список бронирований загружен в формате CSV!" : "Reservations list downloaded as CSV!"
      );
    } catch {
      toast.error(
        lang === "uz" ? "Yuklab olishda xatolik yuz berdi" : lang === "ru" ? "Ошибка при загрузке" : "Error during download"
      );
    }
  };

  // Submit Quick Add Reservation
  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !phone.trim() || !date || !time) {
      toast.error(
        lang === "uz" ? "Iltimos, barcha majburiy maydonlarni to'ldiring" : lang === "ru" ? "Пожалуйста, заполните все обязательные поля" : "Please fill in all required fields"
      );
      return;
    }

    setSaving(true);
    try {
      const selectedTable = tableOptions.find(t => t.id === tableId);
      const tableString = selectedTable 
        ? `${selectedTable.id}-stol (${lang === "uz" ? (selectedTable.nameUz.includes("Terrasa") ? "Terrasa" : selectedTable.nameUz.includes("VIP") ? "VIP Xona" : "Asosiy Zal") : lang === "ru" ? (selectedTable.nameRu.includes("Терраса") ? "Терраса" : selectedTable.nameRu.includes("VIP") ? "VIP Комната" : "Главный Зал") : (selectedTable.nameEn.includes("Terrace") ? "Terrace" : selectedTable.nameEn.includes("VIP") ? "VIP Room" : "Main Hall")})` 
        : "";
      
      const payload = {
        guest_name: guestName.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        date,
        time,
        guests_count: Number(guestsCount),
        special_requests: tableString 
          ? `${lang === "uz" ? "Tanlangan stol" : lang === "ru" ? "Выбранный стол" : "Assigned table"}: ${tableString}. ${specialRequests}`.trim()
          : specialRequests.trim() || null
      };

      await api.post("/reservations/", payload);
      toast.success(
        lang === "uz" ? "Bron muvaffaqiyatli saqlandi!" : lang === "ru" ? "Бронирование успешно сохранено!" : "Reservation successfully saved!"
      );
      
      // Reset form fields
      setGuestName("");
      setPhone("");
      setEmail("");
      setDate("");
      setTime("18:00");
      setGuestsCount(2);
      setTableId(0);
      setSpecialRequests("");
      setShowQuickAddModal(false);
      
      // Refresh Stats
      reloadStats();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      const errMsg = Array.isArray(detail) ? detail[0]?.msg : detail;
      toast.error(errMsg || (lang === "uz" ? "Saqlashda xatolik yuz berdi!" : lang === "ru" ? "Ошибка при сохранении!" : "Error saving reservation!"));
    } finally {
      setSaving(false);
    }
  };

  const handleTableChange = (id: number) => {
    setTableId(id);
    const tableObj = tableOptions.find(t => t.id === id);
    if (tableObj) {
      setGuestsCount(tableObj.capacity);
    }
  };

  // Greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 
    ? (lang === "uz" ? "Xayrli tong" : lang === "ru" ? "Доброе утро" : "Good morning")
    : hour < 18 
      ? (lang === "uz" ? "Xayrli kun" : lang === "ru" ? "Добрый день" : "Good afternoon")
      : (lang === "uz" ? "Xayrli kech" : lang === "ru" ? "Добрый вечер" : "Good evening");

  // Data for Charts
  const reservationsTrend = [
    { day: lang === "uz" ? "Dush" : lang === "ru" ? "Пн" : "Mon", count: 3, x: 40, y: 146 },
    { day: lang === "uz" ? "Sesh" : lang === "ru" ? "Вт" : "Tue", count: 6, x: 100, y: 122 },
    { day: lang === "uz" ? "Chor" : lang === "ru" ? "Ср" : "Wed", count: 5, x: 160, y: 130 },
    { day: lang === "uz" ? "Pay" : lang === "ru" ? "Чт" : "Thu", count: 8, x: 220, y: 106 },
    { day: lang === "uz" ? "Jum" : lang === "ru" ? "Пт" : "Fri", count: 12, x: 280, y: 74 },
    { day: lang === "uz" ? "Shan" : lang === "ru" ? "Сб" : "Sat", count: 15, x: 340, y: 50 },
    { day: lang === "uz" ? "Yak" : lang === "ru" ? "Вс" : "Sun", count: 10, x: 400, y: 90 }
  ];

  const categorySales = [
    { name: lang === "uz" ? "Issiq Taomlar" : lang === "ru" ? "Горячие блюда" : "Main Course", value: "1.2M UZS", val: 120, x: 50, y: 60, w: 40, h: 110, color: "var(--gold)" },
    { name: lang === "uz" ? "Kaboblar" : lang === "ru" ? "Шашлыки" : "Kebabs", value: "850K UZS", val: 85, x: 150, y: 95, w: 40, h: 75, color: "#3b82f6" },
    { name: lang === "uz" ? "Somsa & Salat" : lang === "ru" ? "Самса и салаты" : "Samsa & Salads", value: "500K UZS", val: 50, x: 250, y: 130, w: 40, h: 40, color: "#8b5cf6" },
    { name: lang === "uz" ? "Ichimliklar" : lang === "ru" ? "Напитки" : "Drinks", value: "350K UZS", val: 35, x: 350, y: 145, w: 40, h: 25, color: "#22c55e" }
  ];

  const filteredRecentRes = recentRes.filter(r => 
    r.guest_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.phone.includes(searchQuery)
  );

  const statCards = [
    { icon: <HiCollection />, label: lang === "uz" ? "Taomlar" : lang === "ru" ? "Блюда меню" : "Menu Items", value: stats.menu, color: "#3b82f6", href: "/admin/menu" },
    { icon: <HiTag />, label: lang === "uz" ? "Kategoriyalar" : lang === "ru" ? "Категории" : "Categories", value: stats.categories, color: "#8b5cf6", href: "/admin/categories" },
    { icon: <HiCalendar />, label: lang === "uz" ? "Bronlar" : lang === "ru" ? "Бронирования" : "Reservations", value: stats.reservations, color: "#22c55e", href: "/admin/reservations" },
    { icon: <HiMail />, label: lang === "uz" ? "Yangi Xabarlar" : lang === "ru" ? "Новые сообщения" : "Unread Messages", value: stats.unread, color: "#f59e0b", href: "/admin/contacts" },
  ];

  return (
    <div className="page-enter">
      {/* Welcome header */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <HiClock style={{ color: "#d4a574", fontSize: 16 }} />
            <span style={{ color: "var(--text-deep-muted)", fontSize: 13 }}>
              {new Date().toLocaleDateString(lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--foreground)", marginBottom: 4 }}>
            {greeting}, <span style={{ color: "#d4a574" }}>{user?.username || "Admin"}</span>! 👋
          </h1>
          <p style={{ color: "var(--text-deep-muted)", fontSize: 14 }}>
            {lang === "uz" ? "Osio Restaurant boshqaruv panelidan barcha ma'lumotlarni kuzating" : lang === "ru" ? "Следите за всей информацией из панели управления Osio Restaurant" : "Monitor all information from the Osio Restaurant dashboard"}
          </p>
        </div>

        {/* Simulators & Sound toggler */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button 
            onClick={() => simulateNotification("booking")}
            className="glass glass-hover"
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 50,
              border: "1px solid rgba(212,165,116,0.15)", color: "#d4a574",
              cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s"
            }}
          >
            🔔 {lang === "uz" ? "Bron Test" : lang === "ru" ? "Тест Брон" : "Simulate Booking"}
          </button>
          
          <button 
            onClick={() => simulateNotification("order")}
            className="glass glass-hover"
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 50,
              border: "1px solid rgba(34,197,94,0.15)", color: "#22c55e",
              cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s"
            }}
          >
            🛒 {lang === "uz" ? "Buyurtma Test" : lang === "ru" ? "Тест Заказ" : "Simulate Order"}
          </button>

          <button 
            onClick={toggleSound}
            className="glass glass-hover"
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 50,
              border: "1px solid rgba(212,165,116,0.2)", color: soundEnabled ? "var(--gold)" : "var(--text-deep-muted)",
              cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s"
            }}
          >
            {soundEnabled ? <HiVolumeUp style={{ fontSize: 16 }} /> : <HiVolumeOff style={{ fontSize: 16 }} />}
            {soundEnabled 
              ? (lang === "uz" ? "Tovush yoqilgan" : lang === "ru" ? "Звук включен" : "Sound On") 
              : (lang === "uz" ? "Tovush o'chirilgan" : lang === "ru" ? "Звук выключен" : "Sound Off")}
          </button>
        </div>
      </div>

      {/* Premium Tab Selector */}
      <div 
        className="glass"
        style={{
          display: "inline-flex",
          gap: 6,
          padding: 5,
          borderRadius: 14,
          marginBottom: 32,
          border: "1px solid var(--border-color)",
          background: "rgba(255,255,255,0.02)",
        }}
      >
        <button
          onClick={() => setActiveTab("analytics")}
          style={{
            padding: "10px 20px",
            borderRadius: 10,
            border: "none",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            transition: "all 0.3s",
            background: activeTab === "analytics" ? "linear-gradient(135deg, #d4a574, #b28352)" : "transparent",
            color: activeTab === "analytics" ? "#0a0a0a" : "var(--text-muted)",
          }}
        >
          📈 {lang === "uz" ? "Analitika" : lang === "ru" ? "Аналитика" : "Analytics"}
        </button>
        <button
          onClick={() => setActiveTab("floorplan")}
          style={{
            padding: "10px 20px",
            borderRadius: 10,
            border: "none",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            transition: "all 0.3s",
            background: activeTab === "floorplan" ? "linear-gradient(135deg, #d4a574, #b28352)" : "transparent",
            color: activeTab === "floorplan" ? "#0a0a0a" : "var(--text-muted)",
          }}
        >
          🗺️ {lang === "uz" ? "Stollar Joylashuvi" : lang === "ru" ? "Схема Зала" : "Floor Plan"}
        </button>
        <button
          onClick={() => setActiveTab("waiters")}
          style={{
            padding: "10px 20px",
            borderRadius: 10,
            border: "none",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            transition: "all 0.3s",
            background: activeTab === "waiters" ? "linear-gradient(135deg, #d4a574, #b28352)" : "transparent",
            color: activeTab === "waiters" ? "#0a0a0a" : "var(--text-muted)",
          }}
        >
          🎖️ {lang === "uz" ? "Ofitsiantlar Reytingi" : lang === "ru" ? "Рейтинг Официантов" : "Waiters"}
        </button>
      </div>

      {activeTab === "analytics" && (
        <>
          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, marginBottom: 40 }}>
        {statCards.map((s, i) => (
          <Link key={i} href={s.href} style={{ textDecoration: "none" }}>
            <div className="admin-card glass-hover" style={{ display: "flex", alignItems: "center", gap: 16, cursor: "pointer" }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: `${s.color}12`, border: `1px solid ${s.color}20`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: s.color, fontSize: 22, transition: "all 0.3s",
              }}>
                {s.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif" }}>
                  {loaded ? s.value : "—"}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
                  {s.label}
                  <HiArrowRight style={{ fontSize: 10, opacity: 0.5 }} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{
        display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap",
        padding: "20px 24px", borderRadius: 16,
        background: "linear-gradient(135deg, rgba(212,165,116,0.06), rgba(26,26,46,0.4))",
        border: "1px solid rgba(212,165,116,0.1)",
      }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <HiTrendingUp style={{ color: "#d4a574" }} />
            <span style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>
              {lang === "uz" ? "Tezkor amallar" : lang === "ru" ? "Быстрые действия" : "Quick Actions"}
            </span>
          </div>
          <p style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>
            {lang === "uz" ? "Boshqaruv elementlari va ma'lumotlarni yuklab olish" : lang === "ru" ? "Управление элементами и загрузка информации" : "Control elements and download details"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={() => setShowQuickAddModal(true)} className="btn-gold" style={{ padding: "8px 20px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
            <HiPlus /> {lang === "uz" ? "Yangi Bron qo'shish" : lang === "ru" ? "Добавить бронь" : "Add Booking"}
          </button>
          <button onClick={exportToCSV} className="btn-outline" style={{ padding: "8px 20px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
            <HiDownload /> {lang === "uz" ? "Eksport (CSV)" : lang === "ru" ? "Экспорт (CSV)" : "Export (CSV)"}
          </button>
          <Link href="/admin/menu" className="btn-outline" style={{ padding: "8px 20px", fontSize: 13 }}>
            {lang === "uz" ? "Taomlar" : lang === "ru" ? "Блюда" : "Menu"}
          </Link>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="responsive-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 40 }}>
        {/* Reservations Trend Line Chart */}
        <div className="admin-card" style={{ position: "relative" }}>
          <h3 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
            {lang === "uz" ? "Haftalik bronlar statistikasi (Trend)" : lang === "ru" ? "Статистика бронирований за неделю (Тренд)" : "Weekly Reservations Trend"}
          </h3>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox="0 0 440 200" style={{ width: "100%", minWidth: "400px", height: "auto" }}>
              {/* Grid Lines */}
              <line x1="30" y1="50" x2="420" y2="50" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <text x="15" y="54" fill="rgba(255,255,255,0.3)" fontSize="10" textAnchor="end">15</text>
              
              <line x1="30" y1="90" x2="420" y2="90" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <text x="15" y="94" fill="rgba(255,255,255,0.3)" fontSize="10" textAnchor="end">10</text>

              <line x1="30" y1="130" x2="420" y2="130" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <text x="15" y="134" fill="rgba(255,255,255,0.3)" fontSize="10" textAnchor="end">5</text>

              <line x1="30" y1="170" x2="420" y2="170" stroke="rgba(255,255,255,0.15)" />
              <text x="15" y="174" fill="rgba(255,255,255,0.3)" fontSize="10" textAnchor="end">0</text>

              {/* Area Under Curve */}
              <path 
                d="M 40 170 L 40 146 L 100 122 L 160 130 L 220 106 L 280 74 L 340 50 L 400 90 L 400 170 Z" 
                fill="url(#goldGradient)" 
                opacity="0.12"
              />

              {/* Line path */}
              <path 
                d="M 40 146 L 100 122 L 160 130 L 220 106 L 280 74 L 340 50 L 400 90" 
                fill="none" 
                stroke="var(--gold)" 
                strokeWidth="2.5" 
              />

              {/* Gradients */}
              <defs>
                <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>

              {/* Nodes and Hover Interactions */}
              {reservationsTrend.map((item, idx) => {
                const isHovered = hoveredResIndex === idx;
                return (
                  <g 
                    key={idx} 
                    onMouseEnter={() => setHoveredResIndex(idx)}
                    onMouseLeave={() => setHoveredResIndex(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle 
                      cx={item.x} 
                      cy={item.y} 
                      r={isHovered ? 7 : 4} 
                      fill="var(--background)" 
                      stroke="var(--gold)" 
                      strokeWidth={isHovered ? 3 : 2} 
                      style={{ transition: "all 0.15s" }}
                    />
                    
                    {/* Tooltip text inside node */}
                    {isHovered && (
                      <g>
                        <rect x={item.x - 24} y={item.y - 32} width="48" height="20" rx="4" fill="var(--card-bg)" stroke="var(--gold)" strokeWidth="1" />
                        <text x={item.x} y={item.y - 18} fill="#fff" fontSize="10" fontWeight="700" textAnchor="middle">
                          {item.count} {lang === "uz" ? "ta" : lang === "ru" ? "бр" : "res"}
                        </text>
                      </g>
                    )}

                    {/* X-axis labels */}
                    <text x={item.x} y="188" fill="rgba(255,255,255,0.4)" fontSize="10" textAnchor="middle">
                      {item.day}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Sales by Category Bar Chart */}
        <div className="admin-card" style={{ position: "relative" }}>
          <h3 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
            {lang === "uz" ? "Haftalik sotuvlar ulushi (Kategoriya)" : lang === "ru" ? "Доля продаж за неделю (Категория)" : "Weekly Sales Share (Category)"}
          </h3>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox="0 0 440 200" style={{ width: "100%", minWidth: "400px", height: "auto" }}>
              {/* Grid Lines */}
              <line x1="30" y1="60" x2="420" y2="60" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="30" y1="115" x2="420" y2="115" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="30" y1="170" x2="420" y2="170" stroke="rgba(255,255,255,0.15)" />

              {/* Render Bars */}
              {categorySales.map((bar, idx) => {
                const isHovered = hoveredSalesIndex === idx;
                return (
                  <g 
                    key={idx}
                    onMouseEnter={() => setHoveredSalesIndex(idx)}
                    onMouseLeave={() => setHoveredSalesIndex(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect 
                      x={bar.x} 
                      y={bar.y} 
                      width={bar.w} 
                      height={bar.h} 
                      rx="4"
                      fill={isHovered ? "var(--gold)" : bar.color}
                      opacity={isHovered ? 1 : 0.8}
                      style={{ transition: "all 0.2s" }}
                    />

                    {/* Tooltip on top of bar */}
                    {isHovered && (
                      <g>
                        <rect x={bar.x - 20} y={bar.y - 32} width="80" height="22" rx="4" fill="var(--card-bg)" stroke="var(--gold)" strokeWidth="1" />
                        <text x={bar.x + 20} y={bar.y - 17} fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle">
                          {bar.value}
                        </text>
                      </g>
                    )}

                    {/* Label */}
                    <text x={bar.x + bar.w / 2} y="188" fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle">
                      {bar.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      <div className="responsive-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Recent Reservations */}
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
            <h3 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 600 }}>
              {lang === "uz" ? "So'nggi bronlar" : lang === "ru" ? "Последние брони" : "Recent Bookings"}
            </h3>
            
            {/* Live Search inside card */}
            <div style={{ position: "relative", width: "100%", maxWidth: "180px" }}>
              <HiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-deep-muted)", fontSize: 13 }} />
              <input
                className="input-field"
                style={{ padding: "6px 10px 6px 28px", fontSize: 12, borderRadius: 8, height: "auto" }}
                placeholder={lang === "uz" ? "Ism yoki telefon..." : lang === "ru" ? "Имя или телефон..." : "Name or phone..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          {filteredRecentRes.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center" }}>
              <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>📋</div>
              <p style={{ color: "var(--text-deep-muted)", fontSize: 14 }}>
                {loaded 
                  ? (lang === "uz" ? "Bronlar topilmadi" : lang === "ru" ? "Бронирования не найдены" : "No reservations found") 
                  : (lang === "uz" ? "Yuklanmoqda..." : lang === "ru" ? "Загрузка..." : "Loading...")}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredRecentRes.map((r) => (
                <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <div>
                    <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 500 }}>{r.guest_name}</div>
                    <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>
                      {r.date} · {r.guests_count} {lang === "uz" ? "kishi" : lang === "ru" ? "чел" : "guests"}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", marginTop: 14, paddingTop: 10, textAlign: "right" }}>
            <Link href="/admin/reservations" style={{ color: "#d4a574", fontSize: 12, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>
              {lang === "uz" ? "Barchasini ko'rish" : lang === "ru" ? "Смотреть все" : "View All"} <HiArrowRight />
            </Link>
          </div>
        </div>

        {/* Recent Messages */}
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 600 }}>
              {lang === "uz" ? "So'nggi xabarlar" : lang === "ru" ? "Последние сообщения" : "Recent Messages"}
            </h3>
            <Link href="/admin/contacts" style={{ color: "#d4a574", fontSize: 12, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
              {lang === "uz" ? "Barchasi" : lang === "ru" ? "Все" : "All"} <HiArrowRight />
            </Link>
          </div>
          {recentMsg.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center" }}>
              <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>✉️</div>
              <p style={{ color: "var(--text-deep-muted)", fontSize: 14 }}>
                {loaded 
                  ? (lang === "uz" ? "Xabarlar yo'q" : lang === "ru" ? "Сообщений нет" : "No messages found") 
                  : (lang === "uz" ? "Yuklanmoqda..." : lang === "ru" ? "Загрузка..." : "Loading...")}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recentMsg.map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <div>
                    <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: m.is_read ? 400 : 600 }}>{m.name}</div>
                    <div style={{ color: "var(--text-deep-muted)", fontSize: 12 }}>{m.subject}</div>
                  </div>
                  <span className={`badge ${m.is_read ? "badge-active" : "badge-pending"}`}>
                    {m.is_read 
                      ? (lang === "uz" ? "O'qilgan" : lang === "ru" ? "Прочитано" : "Read") 
                      : (lang === "uz" ? "Yangi" : lang === "ru" ? "Новое" : "New")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </>
      )}


      {/* 🗺️ INTERACTIVE FLOOR PLAN TAB */}
      {activeTab === "floorplan" && (
        <div className="page-enter" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, alignItems: "start" }}>
          
          {/* Left Column: Visual Map */}
          <div className="admin-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Restoran Zallari & Stollar Chizmasi" : lang === "ru" ? "Схема Залов и Столов" : "Restaurant Floor Plan"}
              </h3>
              
              {/* Map Legend */}
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e" }} />
                  {lang === "uz" ? "Bo'sh" : lang === "ru" ? "Свободен" : "Free"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
                  {lang === "uz" ? "Band" : lang === "ru" ? "Занят" : "Occupied"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#fbbf24" }} />
                  {lang === "uz" ? "Buyurtma" : lang === "ru" ? "Заказ" : "Ordering"}
                </span>
              </div>
            </div>

            {/* Zones Grid */}
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              
              {/* Asosiy Zal Zone */}
              <div>
                <h4 style={{ color: "var(--gold)", fontSize: 14, fontWeight: 700, marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 6 }}>
                  🏢 {lang === "uz" ? "Asosiy Zal" : lang === "ru" ? "Главный Зал" : "Main Hall"}
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 16 }}>
                  {tablesList.filter(t => t.zone === "main").map(table => (
                    <div 
                      key={table.id}
                      onClick={() => setSelectedTableMap(table)}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        textAlign: "center",
                        cursor: "pointer",
                        border: selectedTableMap?.id === table.id ? "2px solid var(--gold)" : "1px solid var(--border-color)",
                        background: table.status === "free" ? "rgba(34, 197, 94, 0.08)" : table.status === "occupied" ? "rgba(239, 68, 68, 0.08)" : "rgba(251, 191, 36, 0.08)",
                        boxShadow: selectedTableMap?.id === table.id ? "0 0 15px rgba(212,165,116,0.3)" : "none",
                        transition: "all 0.2s"
                      }}
                    >
                      <div style={{ fontSize: 24, marginBottom: 4 }}>🍽️</div>
                      <div style={{ fontWeight: 700, color: "var(--foreground)", fontSize: 13 }}>{lang === "uz" ? table.nameUz : table.nameEn}</div>
                      <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 2 }}>{table.capacity} {lang === "uz" ? "kishilik" : "guests"}</div>
                      <div style={{ 
                        width: 8, height: 8, borderRadius: "50%", margin: "8px auto 0",
                        background: table.status === "free" ? "#22c55e" : table.status === "occupied" ? "#ef4444" : "#fbbf24"
                      }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Terrasa Zone */}
              <div>
                <h4 style={{ color: "var(--gold)", fontSize: 14, fontWeight: 700, marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 6 }}>
                  🌿 {lang === "uz" ? "Terrasa" : lang === "ru" ? "Терраса" : "Terrace"}
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 16 }}>
                  {tablesList.filter(t => t.zone === "terrace").map(table => (
                    <div 
                      key={table.id}
                      onClick={() => setSelectedTableMap(table)}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        textAlign: "center",
                        cursor: "pointer",
                        border: selectedTableMap?.id === table.id ? "2px solid var(--gold)" : "1px solid var(--border-color)",
                        background: table.status === "free" ? "rgba(34, 197, 94, 0.08)" : table.status === "occupied" ? "rgba(239, 68, 68, 0.08)" : "rgba(251, 191, 36, 0.08)",
                        boxShadow: selectedTableMap?.id === table.id ? "0 0 15px rgba(212,165,116,0.3)" : "none",
                        transition: "all 0.2s"
                      }}
                    >
                      <div style={{ fontSize: 24, marginBottom: 4 }}>⛱️</div>
                      <div style={{ fontWeight: 700, color: "var(--foreground)", fontSize: 13 }}>{lang === "uz" ? table.nameUz : table.nameEn}</div>
                      <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 2 }}>{table.capacity} {lang === "uz" ? "kishilik" : "guests"}</div>
                      <div style={{ 
                        width: 8, height: 8, borderRadius: "50%", margin: "8px auto 0",
                        background: table.status === "free" ? "#22c55e" : table.status === "occupied" ? "#ef4444" : "#fbbf24"
                      }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* VIP Zone */}
              <div>
                <h4 style={{ color: "var(--gold)", fontSize: 14, fontWeight: 700, marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 6 }}>
                  👑 {lang === "uz" ? "VIP Xonalar" : lang === "ru" ? "VIP Комнаты" : "VIP Rooms"}
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 16 }}>
                  {tablesList.filter(t => t.zone === "vip").map(table => (
                    <div 
                      key={table.id}
                      onClick={() => setSelectedTableMap(table)}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        textAlign: "center",
                        cursor: "pointer",
                        border: selectedTableMap?.id === table.id ? "2px solid var(--gold)" : "1px solid var(--border-color)",
                        background: table.status === "free" ? "rgba(34, 197, 94, 0.08)" : table.status === "occupied" ? "rgba(239, 68, 68, 0.08)" : "rgba(251, 191, 36, 0.08)",
                        boxShadow: selectedTableMap?.id === table.id ? "0 0 15px rgba(212,165,116,0.3)" : "none",
                        transition: "all 0.2s"
                      }}
                    >
                      <div style={{ fontSize: 24, marginBottom: 4 }}>⚜️</div>
                      <div style={{ fontWeight: 700, color: "var(--foreground)", fontSize: 13 }}>{lang === "uz" ? table.nameUz : table.nameEn}</div>
                      <div style={{ fontSize: 11, color: "var(--text-deep-muted)", marginTop: 2 }}>{table.capacity} {lang === "uz" ? "kishilik" : "guests"}</div>
                      <div style={{ 
                        width: 8, height: 8, borderRadius: "50%", margin: "8px auto 0",
                        background: table.status === "free" ? "#22c55e" : table.status === "occupied" ? "#ef4444" : "#fbbf24"
                      }} />
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Table Controller */}
          <div className="admin-card" style={{ padding: 24, position: "sticky", top: 20 }}>
            {selectedTableMap ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>
                    ⚙️ {lang === "uz" ? "Stolni Boshqarish" : lang === "ru" ? "Управление столом" : "Table Control"}
                  </h3>
                  <button 
                    onClick={() => setSelectedTableMap(null)}
                    style={{ background: "transparent", border: "none", color: "var(--text-muted)", fontSize: 14, cursor: "pointer" }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: 16, marginBottom: 16 }}>
                  <div style={{ fontSize: 32, textAlign: "center", marginBottom: 10 }}>🍽️</div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", textAlign: "center" }}>
                    {lang === "uz" ? selectedTableMap.nameUz : selectedTableMap.nameEn}
                  </h4>
                  <p style={{ color: "var(--text-muted)", fontSize: 12, textAlign: "center", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    {selectedTableMap.zone === "main" ? (lang === "uz" ? "Asosiy Zal" : "Main Hall") : selectedTableMap.zone === "terrace" ? "Terrasa" : "VIP"}
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 6 }}>
                      {lang === "uz" ? "Stol Holati" : lang === "ru" ? "Статус стола" : "Table Status"}
                    </label>
                    <select
                      className="input-field"
                      value={selectedTableMap.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as "free" | "occupied" | "ordering";
                        setTablesList(prev => prev.map(t => t.id === selectedTableMap.id ? { ...t, status: newStatus } : t));
                        setSelectedTableMap(p => p ? { ...p, status: newStatus } : null);
                        toast.success(lang === "uz" ? "Stol holati yangilandi!" : "Table status updated!");
                      }}
                    >
                      <option value="free">{lang === "uz" ? "Bo'sh (Yashil)" : "Free (Green)"}</option>
                      <option value="occupied">{lang === "uz" ? "Band (Qizil)" : "Occupied (Red)"}</option>
                      <option value="ordering">{lang === "uz" ? "Buyurtma kutilmoqda (Sariq)" : "Ordering (Yellow)"}</option>
                    </select>
                  </div>

                  {selectedTableMap.status !== "free" && (
                    <>
                      <div>
                        <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 6 }}>
                          {lang === "uz" ? "Mijoz ismi" : lang === "ru" ? "Имя клиента" : "Customer Name"}
                        </label>
                        <input
                          className="input-field"
                          value={selectedTableMap.guest}
                          placeholder={lang === "uz" ? "Ismini kiriting..." : "Enter guest name..."}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTablesList(prev => prev.map(t => t.id === selectedTableMap.id ? { ...t, guest: val } : t));
                            setSelectedTableMap(p => p ? { ...p, guest: val } : null);
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 6 }}>
                          {lang === "uz" ? "Joriy Chek Summasi" : lang === "ru" ? "Сумма счета" : "Current Bill"}
                        </label>
                        <input
                          type="number"
                          className="input-field"
                          value={selectedTableMap.bill || ""}
                          placeholder="Summa (so'm)"
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTablesList(prev => prev.map(t => t.id === selectedTableMap.id ? { ...t, bill: val } : t));
                            setSelectedTableMap(p => p ? { ...p, bill: val } : null);
                          }}
                        />
                      </div>
                    </>
                  )}

                  {selectedTableMap.status === "occupied" && (
                    <button
                      className="btn-gold"
                      style={{ marginTop: 10, padding: 12 }}
                      onClick={() => {
                        toast.success(
                          lang === "uz" 
                            ? `Hisob yopildi: ${selectedTableMap.bill.toLocaleString()} so'm. Stol bo'shatildi!` 
                            : `Bill closed: ${selectedTableMap.bill.toLocaleString()} so'm. Table cleared!`
                        );
                        setTablesList(prev => prev.map(t => t.id === selectedTableMap.id ? { ...t, status: "free", guest: "", bill: 0 } : t));
                        setSelectedTableMap(null);
                      }}
                    >
                      💳 {lang === "uz" ? "Hisobni yopish" : "Close Bill / Clear"}
                    </button>
                  )}

                  {selectedTableMap.status === "free" && (
                    <button
                      className="btn-gold"
                      style={{ marginTop: 10, padding: 12 }}
                      onClick={() => {
                        setTableId(selectedTableMap.id);
                        setShowQuickAddModal(true);
                      }}
                    >
                      📅 {lang === "uz" ? "Bron qilish" : "Book Table"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 10px", color: "var(--text-deep-muted)" }}>
                <div style={{ fontSize: 44, marginBottom: 12 }}>🧭</div>
                <h4 style={{ fontWeight: 600, color: "var(--foreground)", marginBottom: 8 }}>
                  {lang === "uz" ? "Stolni tanlang" : lang === "ru" ? "Выберите стол" : "Select a Table"}
                </h4>
                <p style={{ fontSize: 12, lineHeight: 1.5 }}>
                  {lang === "uz" 
                    ? "Tafsilotlar va boshqaruv panelini ochish uchun zal chizmasidagi istalgan stol ustiga bosing." 
                    : "Click any table on the hall diagram to view details and update its status."}
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* 🎖️ WAITER LEADERBOARD TAB */}
      {activeTab === "waiters" && (
        <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          {/* Waiters Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            
            <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 32 }}>🏆</div>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-deep-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {lang === "uz" ? "Hafta ofitsianti" : lang === "ru" ? "Официант недели" : "Waiter of the Week"}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", marginTop: 4 }}>Jasur Mavlonov</div>
                <div style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>120 ta buyurtma</div>
              </div>
            </div>

            <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 32 }}>⭐</div>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-deep-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {lang === "uz" ? "Eng yuqori baho" : lang === "ru" ? "Высший рейтинг" : "Highest Rating"}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", marginTop: 4 }}>Madina Rustamova</div>
                <div style={{ fontSize: 12, color: "var(--gold)", fontWeight: 600 }}>4.8 / 5.0 yulduz</div>
              </div>
            </div>

            <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 32 }}>💸</div>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-deep-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {lang === "uz" ? "Jami Savdo (Ofitsiantlar)" : lang === "ru" ? "Всего продаж" : "Total Sales"}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", marginTop: 4 }}>23,500,000 so'm</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Haftalik tushum</div>
              </div>
            </div>

          </div>

          {/* Waiters Leaderboard Card */}
          <div className="admin-card" style={{ padding: 0, overflow: "auto" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>
                {lang === "uz" ? "Ofitsiantlar faollik va reyting reyestri" : lang === "ru" ? "Реестр активности и рейтинга официантов" : "Waiters Leaderboard"}
              </h3>
            </div>
            
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                  {[
                    lang === "uz" ? "O'rin" : "Rank",
                    lang === "uz" ? "Ofitsiant" : "Waiter",
                    lang === "uz" ? "Reyting" : "Rating",
                    lang === "uz" ? "Buyurtmalar" : "Orders Completed",
                    lang === "uz" ? "Savdo hajmi" : "Sales Volume",
                    lang === "uz" ? "Progress (Plan)" : "Progress (Target)",
                    lang === "uz" ? "Status" : "Status",
                  ].map((h, i) => (
                    <th key={i} style={{ padding: "14px 16px", textAlign: "left", color: "var(--text-muted)", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {waiters.map((w, idx) => {
                  const targetPercent = Math.min(100, Math.round((w.sales / 10000000) * 100));
                  return (
                    <tr key={w.id} className="table-row" style={{ borderBottom: "1px solid var(--border-color)" }}>
                      <td style={{ padding: "16px 16px", fontWeight: 700, fontSize: 14 }}>
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}-o'rin`}
                      </td>
                      <td style={{ padding: "16px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: "50%",
                            background: "rgba(212, 165, 116, 0.1)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: "var(--gold)", fontWeight: 700, fontSize: 12
                          }}>
                            {w.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>{w.name}</div>
                            <div style={{ color: "var(--text-deep-muted)", fontSize: 11 }}>{w.level}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "16px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--gold)", fontWeight: 600, fontSize: 13 }}>
                          ⭐ {w.rating.toFixed(1)}
                        </div>
                      </td>
                      <td style={{ padding: "16px 16px", color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>
                        {w.orders} ta
                      </td>
                      <td style={{ padding: "16px 16px", color: "var(--gold)", fontSize: 14, fontWeight: 700 }}>
                        {w.sales.toLocaleString()} so'm
                      </td>
                      <td style={{ padding: "16px 16px", width: 160 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                            <div style={{ width: `${targetPercent}%`, height: "100%", background: "linear-gradient(90deg, #d4a574, #22c55e)", borderRadius: 3 }} />
                          </div>
                          <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{targetPercent}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "16px 16px" }}>
                        <span style={{
                          padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700,
                          background: w.status === "online" ? "rgba(34, 197, 94, 0.12)" : w.status === "busy" ? "rgba(251, 191, 36, 0.12)" : "rgba(255, 255, 255, 0.04)",
                          color: w.status === "online" ? "#22c55e" : w.status === "busy" ? "#fbbf24" : "var(--text-deep-muted)"
                        }}>
                          {w.status === "online" 
                            ? (lang === "uz" ? "Faol" : lang === "ru" ? "Активен" : "Online")
                            : w.status === "busy"
                            ? (lang === "uz" ? "Band" : lang === "ru" ? "Занят" : "Busy")
                            : (lang === "uz" ? "Oflayn" : lang === "ru" ? "Не в сети" : "Offline")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Quick Add Reservation Modal */}
      {showQuickAddModal && (
        <div className="modal-overlay" onClick={() => setShowQuickAddModal(false)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>
                {lang === "uz" ? "Tezkor bron yaratish" : lang === "ru" ? "Быстрое создание брони" : "Quick Add Reservation"}
              </h2>
              <button 
                onClick={() => setShowQuickAddModal(false)}
                style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "var(--text-muted)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8 }}
              >
                <HiX />
              </button>
            </div>

            <form onSubmit={handleQuickAdd} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Mehmon ismi *" : lang === "ru" ? "Имя гостя *" : "Guest Name *"}
                  </label>
                  <input 
                    className="input-field" 
                    placeholder={lang === "uz" ? "Masalan: Vali Aliev" : lang === "ru" ? "Например: Иван Иванов" : "e.g. John Doe"} 
                    value={guestName} 
                    onChange={(e) => setGuestName(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Telefon raqam *" : lang === "ru" ? "Номер телефона *" : "Phone Number *"}
                  </label>
                  <input 
                    className="input-field" 
                    placeholder="+998901234567" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                  {lang === "uz" ? "Email (ixtiyoriy)" : lang === "ru" ? "Email (необязательно)" : "Email (optional)"}
                </label>
                <input 
                  type="email"
                  className="input-field" 
                  placeholder="name@example.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Sana *" : lang === "ru" ? "Дата *" : "Date *"}
                  </label>
                  <input 
                    type="date"
                    className="input-field" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Vaqt *" : lang === "ru" ? "Время *" : "Time *"}
                  </label>
                  <input 
                    type="time"
                    className="input-field" 
                    value={time} 
                    onChange={(e) => setTime(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Stolni biriktirish" : lang === "ru" ? "Закрепить стол" : "Assign Table"}
                  </label>
                  <select 
                    className="input-field"
                    value={tableId}
                    onChange={(e) => handleTableChange(Number(e.target.value))}
                    style={{ background: "rgba(0,0,0,0.2)", cursor: "pointer" }}
                  >
                    <option value={0} style={{ background: "#161623" }}>
                      {lang === "uz" ? "Stol tanlanmagan" : lang === "ru" ? "Стол не выбран" : "Table not selected"}
                    </option>
                    {tableOptions.map(t => (
                      <option key={t.id} value={t.id} style={{ background: "#161623" }}>
                        {lang === "uz" ? t.nameUz : lang === "ru" ? t.nameRu : t.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                    {lang === "uz" ? "Mehmonlar soni *" : lang === "ru" ? "Количество гостей *" : "Number of Guests *"}
                  </label>
                  <select 
                    className="input-field"
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    style={{ background: "rgba(0,0,0,0.2)", cursor: "pointer" }}
                  >
                    {Array.from({ length: 20 }).map((_, i) => (
                      <option key={i+1} value={i+1} style={{ background: "#161623" }}>
                        {i+1} {lang === "uz" ? "kishi" : lang === "ru" ? "чел" : "guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 6 }}>
                  {lang === "uz" ? "Qo'shimcha istaklar (ixtiyoriy)" : lang === "ru" ? "Особые пожелания (необязательно)" : "Special Requests (optional)"}
                </label>
                <textarea 
                  className="input-field" 
                  placeholder={lang === "uz" ? "Masalan: deraza yonidagi joy" : lang === "ru" ? "Например: место у окна" : "e.g. table near window"} 
                  value={specialRequests} 
                  onChange={(e) => setSpecialRequests(e.target.value)} 
                  rows={2}
                  style={{ resize: "none" }}
                />
              </div>

              <button 
                type="submit" 
                className="btn-gold" 
                style={{ width: "100%", padding: "12px", fontSize: 14, justifyContent: "center", marginTop: 8 }}
                disabled={saving}
              >
                {saving 
                  ? (lang === "uz" ? "Saqlanmoqda..." : lang === "ru" ? "Сохранение..." : "Saving...") 
                  : (lang === "uz" ? "Bron yaratish" : lang === "ru" ? "Создать бронь" : "Create Reservation")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
