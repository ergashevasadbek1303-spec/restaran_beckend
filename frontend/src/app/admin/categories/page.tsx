"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { Category } from "@/types";
import { HiPlus, HiPencil, HiTrash, HiX, HiSortAscending } from "react-icons/hi";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminCategoriesPage() {
  const { lang } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState<"uz" | "ru" | "en">("uz");
  const [form, setForm] = useState({
    name_uz: "", name_ru: "", name_en: "",
    description_uz: "", description_ru: "", description_en: "",
    display_order: 0, is_active: true,
  });
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get("/categories/").then((r) => setCategories(r.data)).catch(() => {});
  };
  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name_uz: "", name_ru: "", name_en: "", description_uz: "", description_ru: "", description_en: "", display_order: categories.length, is_active: true });
    setActiveTab("uz");
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name_uz: cat.name_uz, name_ru: cat.name_ru, name_en: cat.name_en,
      description_uz: cat.description_uz || "", description_ru: cat.description_ru || "", description_en: cat.description_en || "",
      display_order: cat.display_order, is_active: cat.is_active,
    });
    setActiveTab("uz");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, form);
        toast.success(lang === "uz" ? "Kategoriya yangilandi" : lang === "ru" ? "Категория обновлена" : "Category updated");
      } else {
        await api.post("/categories/", form);
        toast.success(lang === "uz" ? "Kategoriya qo'shildi" : lang === "ru" ? "Категория добавлена" : "Category added");
      }
      setShowModal(false);
      load();
    } catch {
      toast.error(lang === "uz" ? "Xatolik yuz berdi!" : lang === "ru" ? "Ошибка!" : "Error!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === "uz" ? "O'chirishni tasdiqlaysizmi?" : lang === "ru" ? "Вы уверены, что хотите удалить?" : "Are you sure you want to delete?")) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success(lang === "uz" ? "O'chirildi" : lang === "ru" ? "Удалено" : "Deleted");
      load();
    } catch {
      toast.error(lang === "uz" ? "Xatolik yuz berdi!" : lang === "ru" ? "Ошибка!" : "Error!");
    }
  };

  const u = (f: string, v: unknown) => setForm((p) => ({ ...p, [f]: v }));

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>
            {lang === "uz" ? "Kategoriyalar" : lang === "ru" ? "Категории" : "Categories"}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, marginTop: 4 }}>
            {lang === "uz"
              ? `Jami ${categories.length} ta kategoriya · ${categories.filter(c => c.is_active).length} ta faol`
              : lang === "ru"
                ? `Всего ${categories.length} категорий · ${categories.filter(c => c.is_active).length} активных`
                : `Total ${categories.length} categories · ${categories.filter(c => c.is_active).length} active`}
          </p>
        </div>
        <button onClick={openCreate} className="btn-gold" style={{ padding: "10px 20px", fontSize: 14 }}>
          <HiPlus /> {lang === "uz" ? "Qo'shish" : lang === "ru" ? "Добавить" : "Add"}
        </button>
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {[
                "#",
                lang === "uz" ? "Nomi (UZ)" : lang === "ru" ? "Название (UZ)" : "Name (UZ)",
                lang === "uz" ? "Nomi (RU)" : lang === "ru" ? "Название (RU)" : "Name (RU)",
                lang === "uz" ? "Nomi (EN)" : lang === "ru" ? "Название (EN)" : "Name (EN)",
                lang === "uz" ? "Tartib" : lang === "ru" ? "Порядок" : "Order",
                lang === "uz" ? "Status" : lang === "ru" ? "Статус" : "Status",
                ""
              ].map((h, i) => (
                <th key={i} style={{ padding: "14px 16px", textAlign: "left", color: "rgba(255,255,255,0.4)", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="table-row" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.3)", fontSize: 13 }}>{cat.id}</td>
                <td style={{ padding: "12px 16px", color: "#fff", fontSize: 14, fontWeight: 500 }}>{cat.name_uz}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{cat.name_ru}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{cat.name_en}</td>
                <td style={{ padding: "12px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <HiSortAscending style={{ fontSize: 14, color: "#d4a574" }} /> {cat.display_order}
                  </div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span className={`badge ${cat.is_active ? "badge-active" : "badge-inactive"}`}>
                    {cat.is_active
                      ? (lang === "uz" ? "Faol" : lang === "ru" ? "Активный" : "Active")
                      : (lang === "uz" ? "Nofaol" : lang === "ru" ? "Неактивный" : "Inactive")}
                  </span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => openEdit(cat)} style={{ background: "rgba(59,130,246,0.1)", border: "none", color: "#3b82f6", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.2)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.1)")}
                    >
                      <HiPencil />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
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
        {categories.length === 0 && (
          <div style={{ padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>📂</div>
            <div style={{ color: "rgba(255,255,255,0.3)" }}>
              {lang === "uz" ? "Kategoriyalar mavjud emas" : lang === "ru" ? "Категории отсутствуют" : "No categories available"}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 540, padding: 32 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>
                {editing
                  ? (lang === "uz" ? "Kategoriyani tahrirlash" : lang === "ru" ? "Редактировать категорию" : "Edit Category")
                  : (lang === "uz" ? "Yangi kategoriya" : lang === "ru" ? "Новая категория" : "New Category")}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8 }}>
                <HiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Language tabs */}
              <div>
                <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                  {lang === "uz" ? "Nom va tavsif" : lang === "ru" ? "Название и описание" : "Name and Description"}
                </label>
                <div style={{ display: "flex", gap: 4, marginBottom: 12, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 3 }}>
                  {(["uz", "ru", "en"] as const).map((l) => (
                    <button key={l} type="button" onClick={() => setActiveTab(l)} style={{
                      flex: 1, padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                      fontSize: 12, fontWeight: 700, letterSpacing: 1,
                      background: activeTab === l ? "linear-gradient(135deg, #d4a574, #b8834a)" : "transparent",
                      color: activeTab === l ? "#0a0a0a" : "rgba(255,255,255,0.4)",
                      transition: "all 0.2s",
                    }}>
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div style={{ display: activeTab === "uz" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder={lang === "uz" ? "Kategoriya nomi (UZ) *" : lang === "ru" ? "Название категории (UZ) *" : "Category Name (UZ) *"} value={form.name_uz} onChange={(e) => u("name_uz", e.target.value)} required />
                  <textarea className="input-field" placeholder={lang === "uz" ? "Tavsif (UZ)" : lang === "ru" ? "Описание (UZ)" : "Description (UZ)"} rows={2} value={form.description_uz} onChange={(e) => u("description_uz", e.target.value)} style={{ resize: "vertical" }} />
                </div>
                <div style={{ display: activeTab === "ru" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder={lang === "uz" ? "Kategoriya nomi (RU) *" : lang === "ru" ? "Название категории (RU) *" : "Category Name (RU) *"} value={form.name_ru} onChange={(e) => u("name_ru", e.target.value)} required />
                  <textarea className="input-field" placeholder={lang === "uz" ? "Tavsif (RU)" : lang === "ru" ? "Описание (RU)" : "Description (RU)"} rows={2} value={form.description_ru} onChange={(e) => u("description_ru", e.target.value)} style={{ resize: "vertical" }} />
                </div>
                <div style={{ display: activeTab === "en" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder={lang === "uz" ? "Kategoriya nomi (EN) *" : lang === "ru" ? "Название категории (EN) *" : "Category Name (EN) *"} value={form.name_en} onChange={(e) => u("name_en", e.target.value)} required />
                  <textarea className="input-field" placeholder={lang === "uz" ? "Tavsif (EN)" : lang === "ru" ? "Описание (EN)" : "Description (EN)"} rows={2} value={form.description_en} onChange={(e) => u("description_en", e.target.value)} style={{ resize: "vertical" }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                    {lang === "uz" ? "Tartib raqami" : lang === "ru" ? "Порядковый номер" : "Display Order"}
                  </label>
                  <input className="input-field" placeholder="0" type="number" value={form.display_order} onChange={(e) => u("display_order", Number(e.target.value))} />
                </div>
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <label style={{
                    display: "flex", alignItems: "center", gap: 10, color: "rgba(255,255,255,0.5)",
                    fontSize: 14, cursor: "pointer", padding: "14px 16px", borderRadius: 12,
                    background: form.is_active ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${form.is_active ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)"}`,
                    transition: "all 0.2s", width: "100%",
                  }}>
                    <input type="checkbox" checked={form.is_active} onChange={(e) => u("is_active", e.target.checked)} style={{ accentColor: "#22c55e" }} />
                    {lang === "uz" ? "Faol" : lang === "ru" ? "Активный" : "Active"}
                  </label>
                </div>
              </div>

              <button type="submit" className="btn-gold" style={{ width: "100%", justifyContent: "center", padding: 14, marginTop: 4 }} disabled={loading}>
                {loading
                  ? (lang === "uz" ? "Saqlanmoqda..." : lang === "ru" ? "Сохранение..." : "Saving...")
                  : (lang === "uz" ? "Saqlash" : lang === "ru" ? "Сохранить" : "Save")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
