"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, getLocalizedName } from "@/lib/utils";
import { HiX, HiPlus, HiMinus, HiTrash, HiShoppingBag, HiCheckCircle } from "react-icons/hi";
import { FaWhatsapp, FaTelegram } from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function CartDrawer() {
  const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { lang } = useLanguage();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  if (!isCartOpen) return null;

  const handleCheckout = (platform: "whatsapp" | "telegram") => {
    if (!name.trim() || !address.trim()) {
      toast.error(
        lang === "uz"
          ? "Ismingiz va manzilingizni to'ldiring!"
          : lang === "ru"
          ? "Пожалуйста, укажите имя и адрес!"
          : "Please fill out name and address!"
      );
      return;
    }

    // Construct checkout message
    let message = "";
    if (lang === "uz") {
      message = `*Assalomu alaykum, Osio Restaurant!*\n\n` +
        `Yangi buyurtma bermoqchiman:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Jami:* ${formatPrice(cartTotal)}\n\n` +
        `*Mijoz:* ${name}\n` +
        `*Yetkazish manzili:* ${address}`;
    } else if (lang === "ru") {
      message = `*Здравствуйте, Osio Restaurant!*\n\n` +
        `Я хочу сделать заказ:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Итого:* ${formatPrice(cartTotal)}\n\n` +
        `*Имя клиента:* ${name}\n` +
        `*Адрес доставки:* ${address}`;
    } else {
      message = `*Hello, Osio Restaurant!*\n\n` +
        `I would like to place an order:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Total:* ${formatPrice(cartTotal)}\n\n` +
        `*Customer Name:* ${name}\n` +
        `*Delivery Address:* ${address}`;
    }

    const encoded = encodeURIComponent(message);

    if (platform === "whatsapp") {
      const whatsappUrl = `https://wa.me/998932325545?text=${encoded}`;
      window.open(whatsappUrl, "_blank");
    } else {
      // Copy to clipboard for easy pasting if redirect client isn't configured
      try {
        navigator.clipboard.writeText(message);
        toast.success(
          lang === "uz"
            ? "Buyurtma nusxalandi! Telegramga o'tib joylashtiring (paste)."
            : lang === "ru"
            ? "Заказ скопирован! Перейдите в Telegram и вставьте его."
            : "Order details copied! Paste it directly in Telegram."
        );
      } catch {
        // Fallback
      }
      const telegramUrl = `https://t.me/share/url?url=https://osio.uz&text=${encoded}`;
      window.open(telegramUrl, "_blank");
    }

    // Clear cart and mark as sent
    setOrderSent(true);
    setTimeout(() => {
      clearCart();
      setIsCartOpen(false);
      setOrderSent(false);
      setName("");
      setAddress("");
    }, 3000);
  };

  return (
    <div
      onClick={() => setIsCartOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 500,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 450,
          height: "100%",
          background: "var(--background)",
          borderLeft: "1px solid var(--border-color)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-10px 0 30px rgba(0,0,0,0.2)",
          animation: "slideInRight 0.3s ease-out forwards",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <HiShoppingBag style={{ color: "var(--gold)", fontSize: 24 }} />
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>
              {lang === "uz" ? "Savat" : lang === "ru" ? "Корзина" : "Your Cart"}
            </h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            style={{
              background: "none",
              border: "none",
              color: "var(--foreground)",
              cursor: "pointer",
              fontSize: 22,
              padding: 4,
              display: "flex",
              alignItems: "center",
            }}
          >
            <HiX />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {orderSent ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{
                width: 70, height: 70, borderRadius: "50%",
                background: "rgba(34,197,94,0.1)", border: "2px solid rgba(34,197,94,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px",
              }}>
                <HiCheckCircle style={{ fontSize: 36, color: "#22c55e" }} />
              </div>
              <h3 style={{ color: "#22c55e", fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                {lang === "uz" ? "Rahmat!" : lang === "ru" ? "Спасибо!" : "Thank You!"}
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
                {lang === "uz" ? "Siz tanlangan ilovaga yo'naltirildingiz." : lang === "ru" ? "Вы перенаправлены в выбранное приложение." : "You have been redirected to the selected app."}
              </p>
            </div>
          ) : cartItems.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
              <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>🛒</div>
              <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.6 }}>
                {lang === "uz" ? "Savat bo'sh. Menyudan taom tanlang!" : lang === "ru" ? "Корзина пуста. Выберите блюда из меню!" : "Your cart is empty. Choose some delicious dishes!"}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {cartItems.map((item) => (
                <div
                  key={item.menuItem.id}
                  className="glass-light"
                  style={{ padding: 14, display: "flex", gap: 12, alignItems: "center" }}
                >
                  {item.menuItem.image_url && (
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 8,
                        background: `url(${item.menuItem.image_url}) center/cover`,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--foreground)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        marginBottom: 4,
                      }}
                    >
                      {getLocalizedName(item.menuItem, lang)}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--gold)", marginBottom: 8 }}>
                      {formatPrice(item.menuItem.price)}
                    </div>
                    {/* Quantity controls */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                        style={{
                          width: 24, height: 24, borderRadius: 6, border: "none",
                          background: "var(--border-light-color)", color: "var(--foreground)",
                          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 12,
                        }}
                      >
                        <HiMinus />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)", minWidth: 20, textAlign: "center" }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                        style={{
                          width: 24, height: 24, borderRadius: 6, border: "none",
                          background: "var(--border-light-color)", color: "var(--foreground)",
                          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 12,
                        }}
                      >
                        <HiPlus />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.menuItem.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "rgba(239, 68, 68, 0.7)",
                      cursor: "pointer",
                      fontSize: 18,
                      padding: 6,
                    }}
                  >
                    <HiTrash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info/form & submit */}
        {cartItems.length > 0 && !orderSent && (
          <div
            style={{
              padding: "20px 24px",
              borderTop: "1px solid var(--border-color)",
              background: "var(--card-bg)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>
                {lang === "uz" ? "Jami:" : lang === "ru" ? "Итого:" : "Total:"}
              </span>
              <span style={{ fontSize: 22, fontWeight: 700, color: "var(--gold)" }}>
                {formatPrice(cartTotal)}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                className="input-field"
                style={{ padding: "10px 14px", fontSize: 13 }}
                placeholder={lang === "uz" ? "Ismingiz *" : lang === "ru" ? "Ваше имя *" : "Your Name *"}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="input-field"
                style={{ padding: "10px 14px", fontSize: 13 }}
                placeholder={lang === "uz" ? "Manzil (ko'cha, uy) *" : lang === "ru" ? "Адрес (улица, дом) *" : "Delivery Address *"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  onClick={() => handleCheckout("telegram")}
                  className="btn-gold"
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    padding: 12,
                    fontSize: 13,
                    background: "linear-gradient(135deg, #0088cc, #0077b5)", // Telegram blue
                    color: "#fff",
                    border: "none",
                  }}
                >
                  <FaTelegram style={{ fontSize: 16, marginRight: 6 }} />
                  Telegram
                </button>
                <button
                  type="button"
                  onClick={() => handleCheckout("whatsapp")}
                  className="btn-gold"
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    padding: 12,
                    fontSize: 13,
                    background: "linear-gradient(135deg, #25D366, #128C7E)", // WhatsApp green
                    color: "#fff",
                    border: "none",
                  }}
                >
                  <FaWhatsapp style={{ fontSize: 16, marginRight: 6 }} />
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
