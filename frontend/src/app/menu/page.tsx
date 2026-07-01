"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedName, getLocalizedDescription, formatPrice } from "@/lib/utils";
import api from "@/lib/api";
import type { MenuItem, Category } from "@/types";
import { HiStar, HiSearch, HiX, HiOutlineChatAlt2 } from "react-icons/hi";
import { useCart } from "@/context/CartContext";
import { mockCategories, mockMenuItems } from "@/lib/mockData";
import toast from "react-hot-toast";

interface Review {
  name: string;
  rating: number;
  comment: string;
  date: string;
}

const defaultMockReviews: Record<number, Review[]> = {
  1: [
    { name: "Jasur", rating: 5, comment: "Haqiqiy to'y oshi! Go'shti yumshoq va mayin. Masallig'i o'ta sifatli.", date: "2026-06-25" },
    { name: "Elena", rating: 5, comment: "Очень вкусный плов, рис рассыпчатый. Принесли горячим!", date: "2026-06-24" }
  ],
  2: [
    { name: "Farhod", rating: 4, comment: "Issiq va mazali somsa, go'shti ziravorlar bilan juda zo'r.", date: "2026-06-23" },
    { name: "Anna", rating: 5, comment: "Хрустящее тесто и сочная начинка. Пальчики оближешь!", date: "2026-06-22" }
  ],
  3: [
    { name: "Sardor", rating: 5, comment: "Shashlik juda ajoyib marinadlangan, go'shti juda mayin ekan.", date: "2026-06-21" }
  ]
};

export default function MenuPage() {
  const { t, lang } = useLanguage();
  const { addToCart } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Reviews states
  const [modalTab, setModalTab] = useState<"info" | "reviews">("info");
  const [itemReviews, setItemReviews] = useState<Review[]>([]);
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/categories/"),
      api.get("/menu/"),
    ]).then(([catRes, menuRes]) => {
      if (catRes.data && catRes.data.length > 0) {
        setCategories(catRes.data);
      } else {
        setCategories(mockCategories);
      }
      if (menuRes.data && menuRes.data.length > 0) {
        setItems(menuRes.data);
      } else {
        setItems(mockMenuItems);
      }
    }).catch(() => {
      setCategories(mockCategories);
      setItems(mockMenuItems);
    }).finally(() => setLoading(false));
  }, []);

  // Sync reviews when item is selected
  useEffect(() => {
    if (selectedItem) {
      const localReviews = localStorage.getItem(`reviews_${selectedItem.id}`);
      if (localReviews) {
        try {
          setItemReviews(JSON.parse(localReviews));
        } catch {
          setItemReviews(defaultMockReviews[selectedItem.id] || []);
        }
      } else {
        const defaultReviews = defaultMockReviews[selectedItem.id] || [
          {
            name: lang === "uz" ? "Mijoz" : lang === "ru" ? "Гость" : "Guest",
            rating: 5,
            comment: lang === "uz" ? "Juda mazali taom, barchaga tavsiya qilaman!" : lang === "ru" ? "Очень вкусное блюдо, рекомендую всем!" : "Very delicious dish, highly recommend!",
            date: "2026-06-25"
          }
        ];
        setItemReviews(defaultReviews);
      }
      setModalTab("info");
    }
  }, [selectedItem, lang]);

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (!newReviewComment.trim()) {
      toast.error(lang === "uz" ? "Iltimos, fikringizni yozing" : lang === "ru" ? "Пожалуйста, напишите отзыв" : "Please enter a comment");
      return;
    }

    const newRev: Review = {
      name: newReviewName.trim() || (lang === "uz" ? "Anonim" : lang === "ru" ? "Аноним" : "Anonymous"),
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      date: new Date().toISOString().split("T")[0]
    };

    const updatedReviews = [newRev, ...itemReviews];
    setItemReviews(updatedReviews);
    localStorage.setItem(`reviews_${selectedItem.id}`, JSON.stringify(updatedReviews));

    toast.success(lang === "uz" ? "Fikr-mulohaza qo'shildi!" : lang === "ru" ? "Отзыв успешно добавлен!" : "Review added successfully!");
    setNewReviewName("");
    setNewReviewRating(5);
    setNewReviewComment("");
  };

  const filtered = items
    .filter((i) => activeCategory ? i.category_id === activeCategory : true)
    .filter((i) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return getLocalizedName(i, lang).toLowerCase().includes(s) || getLocalizedDescription(i, lang).toLowerCase().includes(s);
    });

  // Calculate average rating of itemReviews
  const avgRating = itemReviews.length > 0 
    ? (itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length).toFixed(1)
    : "5.0";

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 100, minHeight: "100vh" }} className="page-enter">
        <section className="section-padding" style={{ paddingTop: 40 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", letterSpacing: 5, textTransform: "uppercase", marginBottom: 14, fontWeight: 600 }}>✦ Osio ✦</div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 700, color: "var(--foreground)", marginBottom: 8 }}>{t("menu.title")}</h1>
              <div className="gold-divider" />
              <p style={{ color: "var(--text-muted)", fontSize: 15, marginTop: 16, maxWidth: 500, margin: "16px auto 0" }}>
                {lang === "uz" ? "Eng mazali taomlarni topishingiz uchun" : lang === "ru" ? "Найдите самые вкусные блюда" : "Find the most delicious dishes"}
              </p>
            </div>

            {/* Search */}
            <div style={{ maxWidth: 500, margin: "0 auto 32px", position: "relative" }}>
              <HiSearch style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)", fontSize: 18 }} />
              <input
                className="input-field"
                style={{ paddingLeft: 44, paddingRight: search ? 44 : 18 }}
                placeholder={lang === "uz" ? "Taomlarni qidiring..." : lang === "ru" ? "Поиск блюд..." : "Search dishes..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 16 }}>
                  <HiX />
                </button>
              )}
            </div>

            {/* Category Tabs */}
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 }}>
              <button onClick={() => setActiveCategory(null)}
                style={{
                  padding: "10px 28px", borderRadius: 50, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
                  transition: "all 0.3s",
                  background: activeCategory === null ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "var(--border-light-color)",
                  color: activeCategory === null ? "var(--background)" : "var(--text-muted)",
                  boxShadow: activeCategory === null ? "0 4px 16px rgba(212,165,116,0.25)" : "none",
                }}
              >
                {t("menu.all")} ({items.length})
              </button>
              {categories.map((cat) => {
                const count = items.filter(i => i.category_id === cat.id).length;
                return (
                  <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                    style={{
                      padding: "10px 28px", borderRadius: 50, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
                      transition: "all 0.3s",
                      background: activeCategory === cat.id ? "linear-gradient(135deg, var(--gold), var(--gold-dark))" : "var(--border-light-color)",
                      color: activeCategory === cat.id ? "var(--background)" : "var(--text-muted)",
                      boxShadow: activeCategory === cat.id ? "0 4px 16px rgba(212,165,116,0.25)" : "none",
                    }}
                  >
                    {getLocalizedName(cat, lang)} ({count})
                  </button>
                );
              })}
            </div>

            {/* Grid */}
            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="glass animate-shimmer" style={{ height: 340, borderRadius: 16 }} />
                ))}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
                {filtered.map((item) => (
                  <div key={item.id} className="glass glass-hover" style={{ overflow: "hidden", opacity: item.is_available ? 1 : 0.5, cursor: "pointer" }}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div style={{ height: 200, background: item.image_url ? `url(${item.image_url}) center/cover` : "linear-gradient(135deg, #1a1a2e, #16213e)", position: "relative" }}>
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 50%, rgba(10,10,10,0.5) 100%)" }} />
                      {item.is_featured && (
                        <div style={{ position: "absolute", top: 12, right: 12 }}>
                          <span className="badge badge-active" style={{ display: "flex", alignItems: "center", gap: 4 }}><HiStar /> Featured</span>
                        </div>
                      )}
                      {!item.is_available && (
                        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ color: "#ef4444", fontWeight: 600, fontSize: 14, background: "rgba(0,0,0,0.5)", padding: "6px 16px", borderRadius: 50 }}>{t("menu.unavailable")}</span>
                        </div>
                      )}
                    </div>
                     <div style={{ padding: 22 }}>
                      <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--foreground)", marginBottom: 6 }}>{getLocalizedName(item, lang)}</h3>
                      <p style={{ color: "var(--text-muted)", fontSize: 13, lineHeight: 1.7, marginBottom: 14, minHeight: 36 }}>
                        {(getLocalizedDescription(item, lang) || "—").slice(0, 80)}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: "var(--gold)" }}>{formatPrice(item.price)}</div>
                        {item.is_available && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item);
                            }}
                            style={{
                              width: 32, height: 32, borderRadius: 8, border: "none",
                              background: "var(--gold)", color: "#0a0a0a",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              cursor: "pointer", fontSize: 18, fontWeight: 700,
                              transition: "all 0.3s"
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                          >
                            +
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: 80 }}>
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>🍽️</div>
                <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 16 }}>
                  {lang === "uz" ? "Taomlar topilmadi" : lang === "ru" ? "Блюда не найдены" : "No dishes found"}
                </div>
                {search && (
                  <button onClick={() => setSearch("")} className="btn-outline" style={{ marginTop: 16 }}>
                    {lang === "uz" ? "Qidiruvni tozalash" : lang === "ru" ? "Очистить поиск" : "Clear search"}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="glass modal-content" style={{ width: "100%", maxWidth: 520, padding: 0, overflow: "hidden" }} onClick={(e) => e.stopPropagation()}>
            {/* Header Image */}
            <div style={{ height: 200, background: selectedItem.image_url ? `url(${selectedItem.image_url}) center/cover` : "linear-gradient(135deg, #1a1a2e, #16213e)", position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 40%, rgba(10,10,10,0.8) 100%)" }} />
              <button onClick={() => setSelectedItem(null)} style={{ position: "absolute", top: 16, right: 16, width: 36, height: 36, borderRadius: "50%", background: "rgba(0,0,0,0.5)", border: "none", color: "#fff", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "rotate(90deg)"} onMouseLeave={(e) => e.currentTarget.style.transform = "rotate(0deg)"}>
                <HiX />
              </button>
              
              <div style={{ position: "absolute", bottom: 16, left: 20, display: "flex", alignItems: "center", gap: 8 }}>
                {selectedItem.is_featured && (
                  <span className="badge badge-active" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, padding: "4px 10px" }}><HiStar /> Featured</span>
                )}
                <span className="glass" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, padding: "4px 10px", color: "var(--gold)", border: "1px solid rgba(212,165,116,0.3)" }}>
                  <HiStar /> {avgRating} ({itemReviews.length})
                </span>
              </div>
            </div>

            {/* Modal Navigation Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)", background: "rgba(0,0,0,0.1)" }}>
              <button 
                onClick={() => setModalTab("info")}
                style={{
                  flex: 1, padding: "14px 0", background: "none", border: "none", color: modalTab === "info" ? "var(--gold)" : "var(--text-muted)",
                  fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
                  borderBottom: modalTab === "info" ? "2px solid var(--gold)" : "2px solid transparent"
                }}
              >
                {lang === "uz" ? "Tavsif" : lang === "ru" ? "Описание" : "Description"}
              </button>
              <button 
                onClick={() => setModalTab("reviews")}
                style={{
                  flex: 1, padding: "14px 0", background: "none", border: "none", color: modalTab === "reviews" ? "var(--gold)" : "var(--text-muted)",
                  fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
                  borderBottom: modalTab === "reviews" ? "2px solid var(--gold)" : "2px solid transparent",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                }}
              >
                <HiOutlineChatAlt2 style={{ fontSize: 16 }} />
                {lang === "uz" ? "Fikrlar" : lang === "ru" ? "Отзывы" : "Reviews"} ({itemReviews.length})
              </button>
            </div>

            {/* Modal Body content */}
            <div style={{ padding: 24 }}>
              {modalTab === "info" ? (
                <div>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: "var(--foreground)", marginBottom: 12 }}>{getLocalizedName(selectedItem, lang)}</h2>
                  <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.8, marginBottom: 24 }}>
                    {getLocalizedDescription(selectedItem, lang) || (lang === "uz" ? "Tavsif mavjud emas" : lang === "ru" ? "Описание недоступно" : "No description available")}
                  </p>
                  
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderTop: "1px solid var(--border-color)", flexWrap: "wrap", gap: 16 }}>
                    <div>
                      <div style={{ color: "var(--text-deep-muted)", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{lang === "uz" ? "Narxi" : lang === "ru" ? "Цена" : "Price"}</div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: "var(--gold)" }}>{formatPrice(selectedItem.price)}</div>
                    </div>
                    {selectedItem.is_available ? (
                      <button
                        onClick={() => {
                          addToCart(selectedItem);
                          setSelectedItem(null);
                        }}
                        className="btn-gold"
                        style={{ fontSize: 14, padding: "12px 24px" }}
                      >
                        {lang === "uz" ? "Savatga qo'shish" : lang === "ru" ? "В корзину" : "Add to Cart"}
                      </button>
                    ) : (
                      <span className="badge badge-inactive" style={{ padding: "6px 16px", fontSize: 13 }}>
                        {t("menu.unavailable")}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  {/* Reviews List */}
                  <div style={{ maxHeight: "200px", overflowY: "auto", paddingRight: 6, display: "flex", flexDirection: "column", gap: 12 }}>
                    {itemReviews.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-deep-muted)", fontSize: 14 }}>
                        {lang === "uz" ? "Fikrlar hali yo'q. Birinchi bo'ling!" : lang === "ru" ? "Отзывов пока нет. Будьте первыми!" : "No reviews yet. Be the first!"}
                      </div>
                    ) : (
                      itemReviews.map((rev, i) => (
                        <div key={i} className="glass-light animate-scale-in" style={{ padding: 14, borderRadius: 12 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                            <div style={{ fontWeight: 600, color: "var(--foreground)", fontSize: 13 }}>{rev.name}</div>
                            <div style={{ color: "var(--text-deep-muted)", fontSize: 10 }}>{rev.date}</div>
                          </div>
                          <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <HiStar key={idx} style={{ color: idx < rev.rating ? "var(--gold)" : "rgba(255,255,255,0.1)", fontSize: 12 }} />
                            ))}
                          </div>
                          <p style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6 }}>{rev.comment}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Review Form */}
                  <form onSubmit={handleAddReview} style={{ borderTop: "1px solid var(--border-color)", paddingTop: 16 }}>
                    <div style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
                      {lang === "uz" ? "Fikr qoldirish" : lang === "ru" ? "Оставить отзыв" : "Leave a Review"}
                    </div>
                    
                    <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                      <input 
                        className="input-field" 
                        placeholder={lang === "uz" ? "Ismingiz" : lang === "ru" ? "Ваше имя" : "Your Name"}
                        value={newReviewName} 
                        onChange={(e) => setNewReviewName(e.target.value)}
                        style={{ padding: "8px 12px", fontSize: 13, flex: 2 }}
                      />
                      
                      {/* Interactive Stars Selection */}
                      <div style={{ display: "flex", alignItems: "center", gap: 3, flex: 3, justifyContent: "flex-end" }}>
                        {Array.from({ length: 5 }).map((_, idx) => {
                          const starVal = idx + 1;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setNewReviewRating(starVal)}
                              style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                            >
                              <HiStar style={{ color: starVal <= newReviewRating ? "var(--gold)" : "rgba(255,255,255,0.15)", fontSize: 20, transition: "transform 0.1s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.2)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    <textarea 
                      className="input-field" 
                      placeholder={lang === "uz" ? "Taom haqida fikringiz..." : lang === "ru" ? "Ваш отзыв о блюде..." : "Your review about the dish..."}
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      rows={2}
                      style={{ padding: "8px 12px", fontSize: 13, resize: "none", marginBottom: 12 }}
                      required
                    />
                    
                    <button 
                      type="submit" 
                      className="btn-gold" 
                      style={{ width: "100%", padding: "10px", fontSize: 13, justifyContent: "center" }}
                    >
                      {lang === "uz" ? "Fikrni yuborish" : lang === "ru" ? "Отправить отзыв" : "Submit Review"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
