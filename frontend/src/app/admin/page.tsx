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
            <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>
              {new Date().toLocaleDateString(lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#fff", marginBottom: 4 }}>
            {greeting}, <span style={{ color: "#d4a574" }}>{user?.username || "Admin"}</span>! 👋
          </h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 14 }}>
            {lang === "uz" ? "Osio Restaurant boshqaruv panelidan barcha ma'lumotlarni kuzating" : lang === "ru" ? "Следите за всей информацией из панели управления Osio Restaurant" : "Monitor all information from the Osio Restaurant dashboard"}
          </p>
        </div>

        {/* Sound toggler */}
        <button 
          onClick={toggleSound}
          className="glass glass-hover"
          style={{
            display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 50,
            border: "1px solid rgba(212,165,116,0.2)", color: soundEnabled ? "var(--gold)" : "rgba(255,255,255,0.3)",
            cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s"
          }}
        >
          {soundEnabled ? <HiVolumeUp style={{ fontSize: 16 }} /> : <HiVolumeOff style={{ fontSize: 16 }} />}
          {soundEnabled 
            ? (lang === "uz" ? "Tovush yoqilgan" : lang === "ru" ? "Звук включен" : "Sound On") 
            : (lang === "uz" ? "Tovush o'chirilgan" : lang === "ru" ? "Звук выключен" : "Sound Off")}
        </button>
      </div>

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
                <div style={{ fontSize: 30, fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif" }}>
                  {loaded ? s.value : "—"}
                </div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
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
            <span style={{ color: "#fff", fontSize: 14, fontWeight: 600 }}>
              {lang === "uz" ? "Tezkor amallar" : lang === "ru" ? "Быстрые действия" : "Quick Actions"}
            </span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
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
          <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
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
          <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 600, marginBottom: 20 }}>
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
            <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>
              {lang === "uz" ? "So'nggi bronlar" : lang === "ru" ? "Последние брони" : "Recent Bookings"}
            </h3>
            
            {/* Live Search inside card */}
            <div style={{ position: "relative", width: "100%", maxWidth: "180px" }}>
              <HiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)", fontSize: 13 }} />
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
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>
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
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{r.guest_name}</div>
                    <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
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
            <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>
              {lang === "uz" ? "So'nggi xabarlar" : lang === "ru" ? "Последние сообщения" : "Recent Messages"}
            </h3>
            <Link href="/admin/contacts" style={{ color: "#d4a574", fontSize: 12, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
              {lang === "uz" ? "Barchasi" : lang === "ru" ? "Все" : "All"} <HiArrowRight />
            </Link>
          </div>
          {recentMsg.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center" }}>
              <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>✉️</div>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>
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
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: m.is_read ? 400 : 600 }}>{m.name}</div>
                    <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>{m.subject}</div>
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

      {/* Quick Add Reservation Modal */}
      {showQuickAddModal && (
        <div className="modal-overlay" onClick={() => setShowQuickAddModal(false)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>
                {lang === "uz" ? "Tezkor bron yaratish" : lang === "ru" ? "Быстрое создание брони" : "Quick Add Reservation"}
              </h2>
              <button 
                onClick={() => setShowQuickAddModal(false)}
                style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8 }}
              >
                <HiX />
              </button>
            </div>

            <form onSubmit={handleQuickAdd} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                  <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
                <label style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, display: "block", marginBottom: 6 }}>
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
