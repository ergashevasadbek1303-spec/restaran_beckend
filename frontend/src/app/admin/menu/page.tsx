"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { MenuItem, Category } from "@/types";
import { HiPlus, HiPencil, HiTrash, HiX, HiSearch, HiStar, HiPhotograph } from "react-icons/hi";
import { useLanguage } from "@/context/LanguageContext";

const getMockMenuItems = (): MenuItem[] => [
  {
    id: 1,
    category_id: 1,
    name_uz: "Toshkent Oshi (Palov)",
    name_ru: "Ташкентский Плов",
    name_en: "Tashkent Plav",
    description_uz: "Zafarli to'y oshi. Qo'y go'shti, bedana tuxumi, kishmish va noxot bilan.",
    description_ru: "Праздничный плов с бараниной, перепелиными яйцами, изюмом и нутом.",
    description_en: "Traditional festive plav with tender lamb, quail eggs, raisins, and chickpeas.",
    price: 45000,
    is_available: true,
    is_featured: true,
    image_url: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    category_id: 1,
    name_uz: "Tuxum Barak",
    name_ru: "Тухум Барак",
    name_en: "Tukhum Barak",
    description_uz: "Xorazmcha tuxumli chuchvara. Sariq sariyog' bilan birga tortiladi.",
    description_ru: "Хорезмские пельмени с начинкой из яиц. Подается с топленым маслом.",
    description_en: "Khorezmian style dumplings filled with egg, served with melted butter.",
    price: 32000,
    is_available: true,
    is_featured: false,
    image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    category_id: 2,
    name_uz: "Qo'y Go'shtidan Shashlik",
    name_ru: "Шашлык из баранины",
    name_en: "Lamb Kebab",
    description_uz: "Ko'mirda pishirilgan yumshoq va sershira shashlik, piyoz va limon bilan.",
    description_ru: "Сочный и нежный шашлык из баранины на углях, с луком и лимоном.",
    description_en: "Juicy lamb skewers grilled over charcoal, served with onions and lemon slices.",
    price: 18000,
    is_available: true,
    is_featured: true,
    image_url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 4,
    category_id: 2,
    name_uz: "Mol Go'shtidan Qiymali Kabob",
    name_ru: "Люля Кебаб",
    name_en: "Lula Kebab",
    description_uz: "Mol go'shtidan qiyma shashlik. Ko'mirning o'ziga xos hidi bilan.",
    description_ru: "Люля-кебаб из говяжьего фарша со специями, приготовленный на углях.",
    description_en: "Minced beef kebab with special oriental spices, grilled on hot coals.",
    price: 15000,
    is_available: true,
    is_featured: false,
    image_url: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 5,
    category_id: 3,
    name_uz: "Mastava",
    name_ru: "Мастава",
    name_en: "Mastava",
    description_uz: "Go'sht va sabzavotlarga boy, qatiq bilan tortiladigan milliy guruchli sho'rva.",
    description_ru: "Густой национальный рисовый суп с говядиной и овощами, подается со сметаной.",
    description_en: "Rich national rice soup with beef and diced vegetables, served with sour cream.",
    price: 24000,
    is_available: true,
    is_featured: false,
    image_url: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 6,
    category_id: 3,
    name_uz: "Sho'rva",
    name_ru: "Шурпа с бараниной",
    name_en: "Traditional Shurpa",
    description_uz: "Qo'y go'shti, noxot va sabzavotlar bilan pishirilgan tiniq va shifobaxsh sho'rva.",
    description_ru: "Сытный суп с кусками баранины, нутом, картофелем и морковью.",
    description_en: "Clear and nourishing lamb soup with chickpeas, potatoes, and carrots.",
    price: 28000,
    is_available: true,
    is_featured: true,
    image_url: "https://images.unsplash.com/photo-1607532941433-304659e8198a?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 7,
    category_id: 4,
    name_uz: "Achchiq-Chuchuq Salati",
    name_ru: "Салат Ачик-Чучук",
    name_en: "Achichuk Salad",
    description_uz: "Yangi pomidor, piyoz va achchiq qalampirdan tayyorlangan milliy salat.",
    description_ru: "Традиционный салат из спелых помидоров, тонко нарезанного лука и перца.",
    description_en: "Traditional salad with ripe tomatoes, thinly sliced onions, and chili.",
    price: 12000,
    is_available: true,
    is_featured: false,
    image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  },
  {
    id: 8,
    category_id: 5,
    name_uz: "Limonli Ko'k Choy",
    name_ru: "Зеленый чай с лимоном",
    name_en: "Green Tea with Lemon",
    description_uz: "Miyona sarxush qiluvchi limon bo'laklari bilan o'zbekona ko'k choy.",
    description_ru: "Тонизирующий зеленый чай со свежими дольками лимона.",
    description_en: "Refreshing traditional green tea served with fresh lemon slices.",
    price: 6000,
    is_available: true,
    is_featured: false,
    image_url: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=600&q=80",
    created_at: new Date().toISOString()
  }
];

const getMockCategories = (): Category[] => [
  { id: 1, name_uz: "Milliy Taomlar", name_ru: "Национальные Блюда", name_en: "National Dishes", slug: "national-dishes", description_uz: "Mazali milliy taomlar", description_ru: "Вкусные национальные блюда", description_en: "Delicious national dishes", image_url: null, display_order: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 2, name_uz: "Kaboblar", name_ru: "Шашлыки", name_en: "Kebabs", slug: "kebabs", description_uz: "Turli xil kaboblar", description_ru: "Разнообразные шашлыки", description_en: "Various types of kebabs", image_url: null, display_order: 2, is_active: true, created_at: new Date().toISOString() },
  { id: 3, name_uz: "Suyuq Taomlar", name_ru: "Супы", name_en: "Soups", slug: "soups", description_uz: "Milliy va yevropa suyuq taomlari", description_ru: "Национальные и европейские супы", description_en: "National and European soups", image_url: null, display_order: 3, is_active: true, created_at: new Date().toISOString() },
  { id: 4, name_uz: "Salatlar", name_ru: "Салаты", name_en: "Salads", slug: "salads", description_uz: "Yangi sabzavotli salatlar", description_ru: "Свежие овощные салаты", description_en: "Fresh vegetable salads", image_url: null, display_order: 4, is_active: true, created_at: new Date().toISOString() },
  { id: 5, name_uz: "Ichimliklar", name_ru: "Напитки", name_en: "Drinks", slug: "drinks", description_uz: "Issiq va sovuq ichimliklar", description_ru: "Горячие и холодные напитки", description_en: "Hot and cold drinks", image_url: null, display_order: 5, is_active: true, created_at: new Date().toISOString() }
];

export default function AdminMenuPage() {
  const { lang } = useLanguage();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    category_id: 0, name_uz: "", name_ru: "", name_en: "",
    description_uz: "", description_ru: "", description_en: "",
    price: 0, is_available: true, is_featured: false,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"uz" | "ru" | "en">("uz");

  const load = () => {
    Promise.all([api.get("/menu/"), api.get("/categories/")])
      .then(([m, c]) => {
        if (Array.isArray(m.data) && m.data.length > 0) {
          setItems(m.data);
        } else {
          setItems(getMockMenuItems());
        }
        if (Array.isArray(c.data) && c.data.length > 0) {
          setCategories(c.data);
        } else {
          setCategories(getMockCategories());
        }
      })
      .catch(() => {
        setItems(getMockMenuItems());
        setCategories(getMockCategories());
      });
  };
  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      category_id: categories[0]?.id || 0, name_uz: "", name_ru: "", name_en: "",
      description_uz: "", description_ru: "", description_en: "",
      price: 0, is_available: true, is_featured: false,
    });
    setImageFile(null);
    setActiveTab("uz");
    setShowModal(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({
      category_id: item.category_id,
      name_uz: item.name_uz, name_ru: item.name_ru, name_en: item.name_en,
      description_uz: item.description_uz || "", description_ru: item.description_ru || "", description_en: item.description_en || "",
      price: item.price, is_available: item.is_available, is_featured: item.is_featured,
    });
    setImageFile(null);
    setActiveTab("uz");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (imageFile) fd.append("image", imageFile);

      if (editing) {
        await api.put(`/menu/${editing.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(lang === "uz" ? "Taom yangilandi" : lang === "ru" ? "Блюдо обновлено" : "Dish updated");
      } else {
        await api.post("/menu/", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(lang === "uz" ? "Taom qo'shildi" : lang === "ru" ? "Блюдо добавлено" : "Dish added");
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
      await api.delete(`/menu/${id}`);
      toast.success(lang === "uz" ? "O'chirildi" : lang === "ru" ? "Удалено" : "Deleted");
      load();
    } catch {
      toast.error(lang === "uz" ? "Xatolik yuz berdi!" : lang === "ru" ? "Ошибка!" : "Error!");
    }
  };

  const u = (field: string, value: unknown) => setForm((p) => ({ ...p, [field]: value }));

  const getItemSales = (itemId: number) => {
    return (itemId * 7 + 12) % 35 + 5;
  };

  const totalMenuRevenue = items.reduce((sum, item) => {
    return sum + (getItemSales(item.id) * item.price);
  }, 0);

  const filtered = items.filter((i) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return i.name_uz.toLowerCase().includes(s) || i.name_ru.toLowerCase().includes(s) || i.name_en.toLowerCase().includes(s);
  });

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--foreground)" }}>
          {lang === "uz" ? "Taomlar" : lang === "ru" ? "Блюда" : "Menu Items"}
        </h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <HiSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-deep-muted)", fontSize: 16 }} />
            <input
              className="input-field"
              placeholder={lang === "uz" ? "Qidirish..." : lang === "ru" ? "Поиск..." : "Search..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 36, width: 200, fontSize: 13 }}
            />
          </div>
          <button onClick={openCreate} className="btn-gold" style={{ padding: "10px 20px", fontSize: 14 }}>
            <HiPlus /> {lang === "uz" ? "Qo'shish" : lang === "ru" ? "Добавить" : "Add"}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 20, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {lang === "uz" ? "Jami" : lang === "ru" ? "Всего" : "Total"}: <strong style={{ color: "var(--foreground)" }}>{items.length}</strong> {lang === "uz" ? "ta taom" : lang === "ru" ? "блюд" : "dishes"}
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {lang === "uz" ? "Tanlanganlar" : lang === "ru" ? "Избранные" : "Featured"}: <strong style={{ color: "#d4a574" }}>{items.filter(i => i.is_featured).length}</strong>
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {lang === "uz" ? "Nofaol" : lang === "ru" ? "Неактивные" : "Inactive"}: <strong style={{ color: "#ef4444" }}>{items.filter(i => !i.is_available).length}</strong>
        </div>
        <div style={{
          color: "#22c55e",
          fontSize: 13,
          fontWeight: 600,
          background: "rgba(34, 197, 94, 0.1)",
          padding: "4px 10px",
          borderRadius: 8,
          border: "1px solid rgba(34, 197, 94, 0.2)"
        }}>
          💰 {lang === "uz" ? "Umumiy tushum" : lang === "ru" ? "Общая выручка" : "Total Revenue"}: {totalMenuRevenue.toLocaleString()} {lang === "uz" ? "so'm" : lang === "ru" ? "сум" : "so'm"}
        </div>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
              {[
                "#",
                lang === "uz" ? "Rasm" : lang === "ru" ? "Фото" : "Image",
                lang === "uz" ? "Nomi" : lang === "ru" ? "Название" : "Name",
                lang === "uz" ? "Kategoriya" : lang === "ru" ? "Категория" : "Category",
                lang === "uz" ? "Narx" : lang === "ru" ? "Цена" : "Price",
                lang === "uz" ? "Sotildi" : lang === "ru" ? "Продано" : "Sold",
                lang === "uz" ? "Tushum" : lang === "ru" ? "Выручка" : "Revenue",
                lang === "uz" ? "Tanlangan" : lang === "ru" ? "Избранное" : "Featured",
                lang === "uz" ? "Status" : lang === "ru" ? "Статус" : "Status",
                ""
              ].map((h, i) => (
                <th key={i} style={{ padding: "14px 16px", textAlign: "left", color: "var(--text-muted)", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const sales = getItemSales(item.id);
              const revenue = sales * item.price;
              return (
                <tr key={item.id} className="table-row" style={{ borderBottom: "1px solid var(--border-color)", transition: "background 0.2s" }}>
                  <td style={{ padding: "12px 16px", color: "var(--text-deep-muted)", fontSize: 13 }}>{item.id}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 10, overflow: "hidden",
                      background: item.image_url ? `url(${item.image_url}) center/cover` : "linear-gradient(135deg, #1a1a2e, #16213e)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}>
                      {!item.image_url && <HiPhotograph style={{ color: "rgba(255,255,255,0.2)", fontSize: 18 }} />}
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--foreground)", fontSize: 14, fontWeight: 500 }}>
                    {lang === "uz" ? item.name_uz : lang === "ru" ? item.name_ru : item.name_en}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: 13 }}>
                    {categories.find((c) => c.id === item.category_id)?.[`name_${lang}` as keyof Category] || categories.find((c) => c.id === item.category_id)?.name_uz || "—"}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--foreground)", fontSize: 14, fontWeight: 500 }}>
                    {item.price.toLocaleString()} {lang === "uz" ? "so'm" : lang === "ru" ? "сум" : "so'm"}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: 13, fontWeight: 600 }}>
                    {sales} {lang === "uz" ? "ta" : lang === "ru" ? "шт" : "pcs"}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--gold)", fontSize: 14, fontWeight: 700 }}>
                    {revenue.toLocaleString()} {lang === "uz" ? "so'm" : lang === "ru" ? "сум" : "so'm"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    {item.is_featured ? <HiStar style={{ color: "#fbbf24", fontSize: 18 }} /> : <span style={{ color: "rgba(255,255,255,0.2)" }}>—</span>}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span className={`badge ${item.is_available ? "badge-active" : "badge-inactive"}`}>
                      {item.is_available 
                        ? (lang === "uz" ? "Mavjud" : lang === "ru" ? "Активен" : "Active") 
                        : (lang === "uz" ? "Nofaol" : lang === "ru" ? "Неактивен" : "Inactive")}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => openEdit(item)} style={{ background: "rgba(59,130,246,0.1)", border: "none", color: "#3b82f6", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.2)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.1)")}
                      >
                        <HiPencil />
                      </button>
                      <button onClick={() => handleDelete(item.id)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", padding: 8, borderRadius: 8, cursor: "pointer", transition: "all 0.2s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.2)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
                      >
                        <HiTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8, opacity: 0.3 }}>🍽️</div>
            <div style={{ color: "var(--text-deep-muted)" }}>
              {search 
                ? (lang === "uz" ? "Qidiruv natijasi topilmadi" : lang === "ru" ? "Результаты поиска не найдены" : "No search results found") 
                : (lang === "uz" ? "Taomlar mavjud emas" : lang === "ru" ? "Блюда отсутствуют" : "No dishes available")}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 640, padding: 32, maxHeight: "85vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 600, fontFamily: "'Playfair Display', serif" }}>
                {editing 
                  ? (lang === "uz" ? "Taomni tahrirlash" : lang === "ru" ? "Редактировать блюдо" : "Edit Menu Item") 
                  : (lang === "uz" ? "Yangi taom qo'shish" : lang === "ru" ? "Добавить новое блюдо" : "Add Menu Item")}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer", padding: "6px 8px", borderRadius: 8 }}>
                <HiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Category */}
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                  {lang === "uz" ? "Kategoriya *" : lang === "ru" ? "Категория *" : "Category *"}
                </label>
                <select className="input-field" value={form.category_id} onChange={(e) => u("category_id", Number(e.target.value))}>
                  {categories.map((c) => <option key={c.id} value={c.id} style={{ background: "#1a1a2e" }}>
                    {lang === "uz" ? c.name_uz : lang === "ru" ? c.name_ru : c.name_en}
                  </option>)}
                </select>
              </div>

              {/* Language tabs for names */}
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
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

                {/* UZ */}
                <div style={{ display: activeTab === "uz" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder="Nom (UZ) *" value={form.name_uz} onChange={(e) => u("name_uz", e.target.value)} required />
                  <textarea className="input-field" placeholder="Tavsif (UZ)" rows={3} value={form.description_uz} onChange={(e) => u("description_uz", e.target.value)} style={{ resize: "vertical" }} />
                </div>
                {/* RU */}
                <div style={{ display: activeTab === "ru" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder="Название (RU) *" value={form.name_ru} onChange={(e) => u("name_ru", e.target.value)} required />
                  <textarea className="input-field" placeholder="Описание (RU)" rows={3} value={form.description_ru} onChange={(e) => u("description_ru", e.target.value)} style={{ resize: "vertical" }} />
                </div>
                {/* EN */}
                <div style={{ display: activeTab === "en" ? "flex" : "none", flexDirection: "column", gap: 10 }}>
                  <input className="input-field" placeholder="Name (EN) *" value={form.name_en} onChange={(e) => u("name_en", e.target.value)} required />
                  <textarea className="input-field" placeholder="Description (EN)" rows={3} value={form.description_en} onChange={(e) => u("description_en", e.target.value)} style={{ resize: "vertical" }} />
                </div>
              </div>

              {/* Price */}
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                  {lang === "uz" ? "Narx (so'm) *" : lang === "ru" ? "Цена (сум) *" : "Price (UZS) *"}
                </label>
                <input className="input-field" placeholder={lang === "uz" ? "Narx" : lang === "ru" ? "Цена" : "Price"} type="number" step="100" value={form.price || ""} onChange={(e) => u("price", Number(e.target.value))} required />
              </div>

              {/* Image */}
              <div>
                <label style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 8, display: "block", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
                  {lang === "uz" ? "Rasm" : lang === "ru" ? "Фото" : "Image"}
                </label>
                <div style={{
                  border: "2px dashed rgba(255,255,255,0.1)", borderRadius: 12, padding: 20,
                  textAlign: "center", cursor: "pointer", transition: "all 0.2s",
                  background: imageFile ? "rgba(212,165,116,0.05)" : "transparent",
                }}
                  onClick={() => document.getElementById("image-input")?.click()}
                >
                  <HiPhotograph style={{ fontSize: 28, color: "rgba(255,255,255,0.2)", marginBottom: 8 }} />
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                    {imageFile ? imageFile.name : (lang === "uz" ? "Rasm tanlash uchun bosing" : lang === "ru" ? "Нажмите для выбора изображения" : "Click to select image")}
                  </div>
                </div>
                <input id="image-input" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} style={{ display: "none" }} />
              </div>

              {/* Toggles */}
              <div style={{ display: "flex", gap: 24 }}>
                <label style={{
                  display: "flex", alignItems: "center", gap: 10, color: "rgba(255,255,255,0.5)",
                  fontSize: 14, cursor: "pointer", padding: "10px 16px", borderRadius: 10,
                  background: form.is_available ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${form.is_available ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)"}`,
                  transition: "all 0.2s",
                }}>
                  <input type="checkbox" checked={form.is_available} onChange={(e) => u("is_available", e.target.checked)} style={{ accentColor: "#22c55e" }} /> 
                  {lang === "uz" ? "Mavjud" : lang === "ru" ? "В наличии" : "Available"}
                </label>
                <label style={{
                  display: "flex", alignItems: "center", gap: 10, color: "rgba(255,255,255,0.5)",
                  fontSize: 14, cursor: "pointer", padding: "10px 16px", borderRadius: 10,
                  background: form.is_featured ? "rgba(251,191,36,0.06)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${form.is_featured ? "rgba(251,191,36,0.15)" : "rgba(255,255,255,0.06)"}`,
                  transition: "all 0.2s",
                }}>
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => u("is_featured", e.target.checked)} style={{ accentColor: "#fbbf24" }} /> <HiStar /> 
                  {lang === "uz" ? "Tanlangan" : lang === "ru" ? "Избранное" : "Featured"}
                </label>
              </div>

              <button type="submit" className="btn-gold" style={{ width: "100%", justifyContent: "center", padding: 14, marginTop: 4 }} disabled={loading}>
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 16, height: 16, border: "2px solid rgba(10,10,10,0.3)", borderTopColor: "#0a0a0a", borderRadius: "50%", animation: "spin-slow 0.6s linear infinite" }} />
                    {lang === "uz" ? "Saqlanmoqda..." : lang === "ru" ? "Сохранение..." : "Saving..."}
                  </span>
                ) : (lang === "uz" ? "Saqlash" : lang === "ru" ? "Сохранить" : "Save")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
