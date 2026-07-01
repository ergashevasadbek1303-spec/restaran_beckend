"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { Contact } from "@/types";
import { HiEye, HiTrash, HiX, HiMail, HiReply } from "react-icons/hi";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminContactsPage() {
  const { lang } = useLanguage();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Contact | null>(null);

  const load = () => {
    api.get("/contacts/").then((r) => setContacts(r.data)).catch(() => {});
  };
  useEffect(load, []);

  const markRead = async (id: number) => {
    try {
      await api.patch(`/contacts/${id}/read`);
      load();
    } catch {
      toast.error(lang === "uz" ? "Xatolik yuz berdi!" : lang === "ru" ? "Ошибка!" : "Error!");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === "uz" ? "Xabarni o'chirishni tasdiqlaysizmi?" : lang === "ru" ? "Вы уверены, что хотите удалить сообщение?" : "Are you sure you want to delete this message?")) return;
    try {
      await api.delete(`/contacts/${id}`);
      toast.success(lang === "uz" ? "Xabar o'chirildi" : lang === "ru" ? "Сообщение удалено" : "Message deleted");
      if (selected?.id === id) setSelected(null);
      load();
    } catch {
      toast.error(lang === "uz" ? "Xatolik yuz berdi!" : lang === "ru" ? "Ошибка!" : "Error!");
    }
  };

  const openDetail = (c: Contact) => {
    setSelected(c);
    if (!c.is_read) markRead(c.id);
  };

  const filtered = filter === "all" ? contacts : filter === "unread" ? contacts.filter((c) => !c.is_read) : contacts.filter((c) => c.is_read);

  const filterTabs = [
    { key: "all", label: lang === "uz" ? "Barchasi" : lang === "ru" ? "Все" : "All", count: contacts.length, color: "#d4a574" },
    { key: "unread", label: lang === "uz" ? "O'qilmagan" : lang === "ru" ? "Непрочитанные" : "Unread", count: contacts.filter((c) => !c.is_read).length, color: "#fbbf24" },
    { key: "read", label: lang === "uz" ? "O'qilgan" : lang === "ru" ? "Прочитанные" : "Read", count: contacts.filter((c) => c.is_read).length, color: "#22c55e" },
  ];

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>
            {lang === "uz" ? "Xabarlar" : lang === "ru" ? "Сообщения" : "Messages"}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, marginTop: 4 }}>
            {lang === "uz"
              ? `Jami ${contacts.length} ta xabar · ${contacts.filter(c => !c.is_read).length} ta o'qilmagan`
              : lang === "ru"
                ? `Всего ${contacts.length} сообщений · ${contacts.filter(c => !c.is_read).length} непрочитанных`
                : `Total ${contacts.length} messages · ${contacts.filter(c => !c.is_read).length} unread`}
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {filterTabs.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: "8px 20px", borderRadius: 50, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: filter === f.key ? f.color : "rgba(255,255,255,0.06)",
            color: filter === f.key ? "#0a0a0a" : "rgba(255,255,255,0.5)",
            transition: "all 0.2s",
          }}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {[
                "#",
                lang === "uz" ? "Ism" : lang === "ru" ? "Имя" : "Name",
                "Email",
                lang === "uz" ? "Mavzu" : lang === "ru" ? "Тема" : "Subject",
                lang === "uz" ? "Sana" : lang === "ru" ? "Дата" : "Date",
                lang === "uz" ? "Status" : lang === "ru" ? "Статус" : "Status",
                "",
              ].map((h, i) => (
                <th key={i} style={{ padding: "14px 16px", textAlign: "left", color: "rgba(255,255,255,0.4)", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="table-row" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)", cursor: "pointer", background: !c.is_read ? "rgba(251,191,36,0.02)" : "transparent" }} onClick={() => openDetail(c)}>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
                  {!c.is_read && <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#fbbf24", marginRight: 6 }} />}
                  {c.id}
                </td>
                <td style={{ padding: "12px 16px", color: "#fff", fontSize: 14, fontWeight: c.is_read ? 400 : 600 }}>{c.name}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{c.email}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{c.subject}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
                  {new Date(c.created_at).toLocaleDateString(lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US")}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span className={`badge ${c.is_read ? "badge-active" : "badge-pending"}`}>
                    {c.is_read
                      ? (lang === "uz" ? "O'qilgan" : lang === "ru" ? "Прочитано" : "Read")
                      : (lang === "uz" ? "Yangi" : lang === "ru" ? "Новое" : "New")}
                  </span>
                </td>
                <td style={{ padding: "12px 16px" }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => openDetail(c)} style={{ background: "rgba(59,130,246,0.1)", border: "none", color: "#3b82f6", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.2)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.1)")}
                    >
                      <HiEye />
                    </button>
                    <button onClick={() => handleDelete(c.id)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.2)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
                    >
                      <HiTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>✉️</div>
            <div style={{ color: "rgba(255,255,255,0.3)" }}>
              {lang === "uz" ? "Xabarlar mavjud emas" : lang === "ru" ? "Сообщения отсутствуют" : "No messages found"}
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 520, padding: 0, overflow: "hidden" }} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{
              padding: "24px 28px", borderBottom: "1px solid rgba(255,255,255,0.06)",
              background: "linear-gradient(135deg, rgba(212,165,116,0.06), transparent)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <HiMail style={{ color: "#d4a574" }} />
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>
                      {lang === "uz" ? "Xabar" : lang === "ru" ? "Сообщение" : "Message"}
                    </span>
                  </div>
                  <h2 style={{ color: "#fff", fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{selected.subject}</h2>
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <div style={{ color: "#d4a574", fontSize: 14, fontWeight: 500 }}>{selected.name}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>{selected.email}</div>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8, flexShrink: 0 }}>
                  <HiX />
                </button>
              </div>
            </div>

            {/* Body */}
            <div style={{ padding: 28 }}>
              <div style={{
                color: "rgba(255,255,255,0.75)", fontSize: 15, lineHeight: 1.8,
                background: "rgba(255,255,255,0.03)", padding: 20, borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.04)",
                marginBottom: 20,
              }}>
                {selected.message}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div style={{ color: "rgba(255,255,255,0.25)", fontSize: 12 }}>
                  {new Date(selected.created_at).toLocaleString(lang === "uz" ? "uz-UZ" : lang === "ru" ? "ru-RU" : "en-US")}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`} className="btn-gold" style={{ padding: "8px 20px", fontSize: 13, textDecoration: "none" }}>
                    <HiReply /> {lang === "uz" ? "Javob yozish" : lang === "ru" ? "Ответить" : "Reply"}
                  </a>
                  <button onClick={() => { handleDelete(selected.id); }} className="btn-danger" style={{ padding: "8px 16px", fontSize: 13 }}>
                    <HiTrash /> {lang === "uz" ? "O'chirish" : lang === "ru" ? "Удалить" : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
