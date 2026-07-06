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
  const [tableNum, setTableNum] = useState<string | null>(null);
  
  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "click" | "payme">("cash");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "sending_otp" | "otp_sent" | "verifying" | "success">("idle");
  const [pendingPlatform, setPendingPlatform] = useState<"whatsapp" | "telegram">("telegram");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tbl = params.get("table");
      if (tbl) {
        setTableNum(tbl);
        setAddress(
          lang === "uz"
            ? `Stol #${tbl} (Restoranda)`
            : lang === "ru"
            ? `Стол #${tbl} (В ресторане)`
            : `Table #${tbl} (In-restaurant)`
        );
      }
    }
  }, [lang, isCartOpen]);

  if (!isCartOpen) return null;

  const handleCheckout = (platform: "whatsapp" | "telegram", isPrepaid = false) => {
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

    // If Click/Payme selected and not yet prepaid, trigger payment modal flow first
    if ((paymentMethod === "click" || paymentMethod === "payme") && !isPrepaid) {
      setPendingPlatform(platform);
      setPaymentStatus("idle");
      setPhoneNumber("");
      setOtpCode("");
      setShowPaymentModal(true);
      return;
    }

    // Construct payment string
    const payStrUz = paymentMethod === "cash" ? "Naqd pul / Terminal" : paymentMethod === "click" ? "CLICK (To'langan)" : "PAYME (To'langan)";
    const payStrRu = paymentMethod === "cash" ? "Наличные / Терминал" : paymentMethod === "click" ? "CLICK (Оплачено)" : "PAYME (Оплачено)";
    const payStrEn = paymentMethod === "cash" ? "Cash / Terminal" : paymentMethod === "click" ? "CLICK (Prepaid)" : "PAYME (Prepaid)";

    // Construct checkout message
    let message = "";
    if (lang === "uz") {
      message = `*Assalomu alaykum, Osio Restaurant!*\n\n` +
        `Yangi buyurtma bermoqchiman:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Jami:* ${formatPrice(cartTotal)}\n` +
        `*To'lov turi:* ${payStrUz}\n\n` +
        `*Mijoz:* ${name}\n` +
        `*Turi:* ${tableNum ? `Stolda buyurtma (#${tableNum})` : `Yetkazib berish`}\n` +
        `*Manzil:* ${address}`;
    } else if (lang === "ru") {
      message = `*Здравствуйте, Osio Restaurant!*\n\n` +
        `Я хочу сделать заказ:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Итого:* ${formatPrice(cartTotal)}\n` +
        `*Способ оплаты:* ${payStrRu}\n\n` +
        `*Имя клиента:* ${name}\n` +
        `*Тип:* ${tableNum ? `Заказ за столом (#${tableNum})` : `Доставка`}\n` +
        `*Адрес доставки:* ${address}`;
    } else {
      message = `*Hello, Osio Restaurant!*\n\n` +
        `I would like to place an order:\n` +
        `----------------------------------------\n` +
        cartItems.map((item, idx) => `${idx + 1}. ${getLocalizedName(item.menuItem, lang)} x ${item.quantity} = ${formatPrice(item.menuItem.price * item.quantity)}`).join("\n") +
        `\n----------------------------------------\n` +
        `*Total:* ${formatPrice(cartTotal)}\n` +
        `*Payment Method:* ${payStrEn}\n\n` +
        `*Customer Name:* ${name}\n` +
        `*Type:* ${tableNum ? `Table order (#${tableNum})` : `Delivery`}\n` +
        `*Delivery Address:* ${address}`;
    }

    const encoded = encodeURIComponent(message);

    if (platform === "whatsapp") {
      const whatsappUrl = `https://wa.me/998932325545?text=${encoded}`;
      window.open(whatsappUrl, "_blank");
    } else {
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
      setPaymentMethod("cash");
    }, 3000);
  };

  const handleSendOtp = () => {
    if (!phoneNumber || phoneNumber.length < 9) {
      toast.error(lang === "uz" ? "Telefon raqamini to'g'ri kiriting!" : "Введите корректный номер телефона!");
      return;
    }
    setPaymentStatus("sending_otp");
    setTimeout(() => {
      setPaymentStatus("otp_sent");
      toast.success(
        lang === "uz"
          ? "To'lov tasdiqlash kodi yuborildi: 7777"
          : "Код подтверждения отправлен: 7777"
      );
    }, 1500);
  };

  const handleVerifyOtp = () => {
    if (otpCode !== "7777") {
      toast.error(lang === "uz" ? "Tasdiqlash kodi noto'g'ri!" : "Неверный код подтверждения!");
      return;
    }
    setPaymentStatus("verifying");
    setTimeout(() => {
      setPaymentStatus("success");
      toast.success(lang === "uz" ? "To'lov muvaffaqiyatli amalga oshirildi!" : "Оплата успешно завершена!");
      
      setTimeout(() => {
        setShowPaymentModal(false);
        // Continue to WhatsApp or Telegram with prepaid status
        handleCheckout(pendingPlatform, true);
      }, 1500);
    }, 2000);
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
              {/* Name */}
              <input
                className="input-field"
                style={{ padding: "10px 14px", fontSize: 13 }}
                placeholder={lang === "uz" ? "Ismingiz *" : lang === "ru" ? "Ваше имя *" : "Your Name *"}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              {/* Table Ordering Badge or Address Input */}
              {tableNum ? (
                <div
                  className="glass-light"
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1px solid rgba(212, 165, 116, 0.3)",
                    background: "rgba(212, 165, 116, 0.05)",
                    fontSize: 13,
                    color: "var(--gold)",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    {lang === "uz"
                      ? `🔔 Stol ustida buyurtma`
                      : lang === "ru"
                      ? `🔔 Заказ за столом`
                      : `🔔 Table Ordering`}
                  </span>
                  <span style={{ background: "var(--gold)", color: "#000", padding: "2px 8px", borderRadius: 6, fontSize: 11 }}>
                    {lang === "uz" ? `Stol #${tableNum}` : lang === "ru" ? `Стол #${tableNum}` : `Table #${tableNum}`}
                  </span>
                </div>
              ) : (
                <input
                  className="input-field"
                  style={{ padding: "10px 14px", fontSize: 13 }}
                  placeholder={lang === "uz" ? "Manzil (ko'cha, uy) *" : lang === "ru" ? "Адрес (улица, дом) *" : "Delivery Address *"}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              )}

              {/* Payment Method Selector */}
              <div style={{ marginTop: 6, marginBottom: 4 }}>
                <label style={{ fontSize: 12, color: "var(--text-muted)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>
                  {lang === "uz" ? "To'lov usuli" : lang === "ru" ? "Способ оплаты" : "Payment Method"}
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    style={{
                      padding: "8px 4px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      border: paymentMethod === "cash" ? "1px solid var(--gold)" : "1px solid var(--border-color)",
                      background: paymentMethod === "cash" ? "rgba(212, 165, 116, 0.1)" : "rgba(255,255,255,0.02)",
                      color: paymentMethod === "cash" ? "var(--gold)" : "var(--text-muted)",
                      transition: "all 0.2s",
                    }}
                  >
                    {lang === "uz" ? "Naqd / Terminal" : lang === "ru" ? "Нал / Терм" : "Cash / Term"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("click")}
                    style={{
                      padding: "8px 4px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      border: paymentMethod === "click" ? "1px solid #00a3ff" : "1px solid var(--border-color)",
                      background: paymentMethod === "click" ? "rgba(0, 163, 255, 0.1)" : "rgba(255,255,255,0.02)",
                      color: paymentMethod === "click" ? "#00a3ff" : "var(--text-muted)",
                      transition: "all 0.2s",
                    }}
                  >
                    CLICK
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("payme")}
                    style={{
                      padding: "8px 4px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      border: paymentMethod === "payme" ? "1px solid #14c8c0" : "1px solid var(--border-color)",
                      background: paymentMethod === "payme" ? "rgba(20, 200, 192, 0.1)" : "rgba(255,255,255,0.02)",
                      color: paymentMethod === "payme" ? "#14c8c0" : "var(--text-muted)",
                      transition: "all 0.2s",
                    }}
                  >
                    Payme
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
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
                    background: "linear-gradient(135deg, #0088cc, #0077b5)",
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
                    background: "linear-gradient(135deg, #25D366, #128C7E)",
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

      {/* Mock Payment Integration Modal Overlay */}
      {showPaymentModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(8px)",
            zIndex: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            className="glass"
            style={{
              width: "100%",
              maxWidth: 400,
              padding: 32,
              borderRadius: 20,
              boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
              border: "1px solid var(--border-color)",
              position: "relative",
              textAlign: "center",
            }}
          >
            <button
              onClick={() => setShowPaymentModal(false)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "var(--foreground)",
                cursor: "pointer",
                fontSize: 20,
              }}
            >
              <HiX />
            </button>

            {/* Logo Brand Header */}
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: paymentMethod === "click" ? "#00a3ff" : "#14c8c0",
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  marginBottom: 4,
                }}
              >
                {paymentMethod}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {lang === "uz" ? "Xavfsiz to'lov tizimi" : "Система безопасных платежей"}
              </div>
            </div>

            {/* Payment Summary */}
            <div
              className="glass-light"
              style={{
                padding: "16px 20px",
                borderRadius: 12,
                marginBottom: 24,
                textAlign: "left",
              }}
            >
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                {lang === "uz" ? "To'lov miqdori:" : "Сумма оплаты:"}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>
                {formatPrice(cartTotal)}
              </div>
            </div>

            {/* Flow Steps */}
            {paymentStatus === "idle" && (
              <div>
                <label style={{ display: "block", textAlign: "left", fontSize: 12, color: "var(--text-muted)", marginBottom: 8, fontWeight: 600 }}>
                  {lang === "uz" ? "Telefon raqami (Click/Payme ro'yxatdan o'tgan)" : "Номер телефона"}
                </label>
                <div style={{ position: "relative", marginBottom: 20 }}>
                  <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>
                    +998
                  </span>
                  <input
                    className="input-field"
                    style={{ paddingLeft: 60, fontSize: 15, fontWeight: 600 }}
                    placeholder="901234567"
                    type="tel"
                    maxLength={9}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                  />
                </div>
                <button
                  onClick={handleSendOtp}
                  className="btn-gold"
                  style={{
                    width: "100%",
                    padding: 14,
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    background: paymentMethod === "click" ? "#00a3ff" : "#14c8c0",
                    border: "none",
                    color: "#fff",
                  }}
                >
                  {lang === "uz" ? "SMS Kod Yuborish" : "Отправить SMS код"}
                </button>
              </div>
            )}

            {paymentStatus === "sending_otp" && (
              <div style={{ padding: "20px 0" }}>
                <div className="spinner" style={{ margin: "0 auto 16px" }}></div>
                <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                  {lang === "uz" ? "SMS kod yuborilmoqda..." : "Отправка SMS кода..."}
                </div>
              </div>
            )}

            {paymentStatus === "otp_sent" && (
              <div>
                <label style={{ display: "block", textAlign: "left", fontSize: 12, color: "var(--text-muted)", marginBottom: 8, fontWeight: 600 }}>
                  {lang === "uz" ? "SMS orqali kelgan kod (7777)" : "Код из SMS (7777)"}
                </label>
                <input
                  className="input-field"
                  style={{ fontSize: 20, textAlign: "center", letterSpacing: 6, fontWeight: 700, marginBottom: 20, padding: 12 }}
                  placeholder="••••"
                  type="text"
                  maxLength={4}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                />
                <button
                  onClick={handleVerifyOtp}
                  className="btn-gold"
                  style={{
                    width: "100%",
                    padding: 14,
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    background: "var(--gold)",
                    border: "none",
                    color: "#000",
                  }}
                >
                  {lang === "uz" ? "To'lovni tasdiqlash" : "Подтвердить оплату"}
                </button>
              </div>
            )}

            {paymentStatus === "verifying" && (
              <div style={{ padding: "20px 0" }}>
                <div className="spinner" style={{ margin: "0 auto 16px" }}></div>
                <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                  {lang === "uz" ? "To'lov tekshirilmoqda..." : "Проверка транзакции..."}
                </div>
              </div>
            )}

            {paymentStatus === "success" && (
              <div style={{ padding: "20px 0" }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    background: "rgba(34,197,94,0.1)",
                    border: "2px solid rgba(34,197,94,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 16px",
                  }}
                >
                  <HiCheckCircle style={{ fontSize: 32, color: "#22c55e" }} />
                </div>
                <div style={{ color: "#22c55e", fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                  {lang === "uz" ? "To'lov muvaffaqiyatli!" : "Оплата успешна!"}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
                  {lang === "uz" ? "Buyurtmangiz tasdiqlanmoqda..." : "Перенаправление..."}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
