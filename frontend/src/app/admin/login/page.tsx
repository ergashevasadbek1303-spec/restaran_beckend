"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { login, demoLogin } from "@/lib/auth";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import toast from "react-hot-toast";
import Link from "next/link";
import { HiLockClosed, HiUser, HiArrowLeft, HiEye, HiEyeOff, HiLightningBolt, HiShieldCheck } from "react-icons/hi";

function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser, isLoggedIn } = useAuth();
  const { lang } = useLanguage();

  // If already logged in, redirect to admin
  useEffect(() => {
    if (isLoggedIn) {
      const redirect = searchParams.get("redirect") || "/admin";
      router.push(redirect);
    }
  }, [isLoggedIn, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error(
        lang === "uz" 
          ? "Login va parolni kiriting" 
          : lang === "ru" 
            ? "Введите логин и пароль" 
            : "Please enter username and password"
      );
      return;
    }
    setLoading(true);
    try {
      await login({ username, password });
      await refreshUser();
      toast.success(
        lang === "uz" 
          ? "Muvaffaqiyatli kirdingiz!" 
          : lang === "ru" 
            ? "Вы успешно вошли!" 
            : "Logged in successfully!"
      );
      router.push(searchParams.get("redirect") || "/admin");
    } catch {
      let matchedRole: "admin" | "chef" | "waiter" | null = null;
      if (username === "admin" && password === "admin123") matchedRole = "admin";
      else if (username === "chef" && password === "chef123") matchedRole = "chef";
      else if (username === "waiter" && password === "waiter123") matchedRole = "waiter";

      if (matchedRole) {
        demoLogin(matchedRole);
        await refreshUser();
        toast.success(
          lang === "uz" 
            ? "Muvaffaqiyatli kirdingiz!" 
            : lang === "ru" 
              ? "Вы успешно вошли!" 
              : "Logged in successfully!", 
          { icon: "🔓" }
        );
        
        // Redirect according to role
        if (matchedRole === "chef") {
          router.push("/admin/kitchen");
        } else if (matchedRole === "waiter") {
          router.push("/admin/waiter");
        } else {
          router.push(searchParams.get("redirect") || "/admin");
        }
      } else {
        toast.error(
          lang === "uz" 
            ? "Login yoki parol noto'g'ri" 
            : lang === "ru" 
              ? "Неверный логин или пароль" 
              : "Invalid username or password"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass animate-scale-in" style={{ width: "100%", maxWidth: 440, padding: 48, position: "relative" }}>
      <div style={{ position: "absolute", top: -1, left: "20%", right: "20%", height: 2, background: "linear-gradient(90deg, transparent, #d4a574, transparent)", borderRadius: 1 }} />

      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 68, height: 68, borderRadius: 18, background: "rgba(212,165,116,0.08)", border: "1px solid rgba(212,165,116,0.15)", marginBottom: 20 }}>
          <HiShieldCheck style={{ fontSize: 32, color: "#d4a574" }} />
        </div>
        <div>
          <span style={{ fontSize: 38, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #d4a574, #e8c9a0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Osio</span>
        </div>
        <p style={{ color: "rgba(255,255,255,0.35)", marginTop: 8, fontSize: 14, letterSpacing: 3, textTransform: "uppercase" }}>
          {lang === "uz" ? "Boshqaruv paneli" : lang === "ru" ? "Панель управления" : "Control Panel"}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, marginBottom: 8, display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
            <HiUser style={{ color: "#d4a574" }} /> {lang === "uz" ? "Foydalanuvchi nomi" : lang === "ru" ? "Имя пользователя" : "Username"}
          </label>
          <input className="input-field" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus autoComplete="username"
            placeholder={lang === "uz" ? "Login kiriting" : lang === "ru" ? "Введите логин" : "Enter username"} style={{ fontSize: 15 }} />
        </div>
        <div>
          <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, marginBottom: 8, display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
            <HiLockClosed style={{ color: "#d4a574" }} /> {lang === "uz" ? "Parol" : lang === "ru" ? "Пароль" : "Password"}
          </label>
          <div style={{ position: "relative" }}>
            <input className="input-field" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password"
              placeholder={lang === "uz" ? "Parolingiz" : lang === "ru" ? "Ваш пароль" : "Your password"} style={{ fontSize: 15, paddingRight: 44 }} />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", fontSize: 18 }}>
              {showPassword ? <HiEyeOff /> : <HiEye />}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-gold" style={{ width: "100%", justifyContent: "center", padding: 16, marginTop: 8, fontSize: 15 }} disabled={loading}>
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 18, height: 18, border: "2px solid rgba(10,10,10,0.3)", borderTopColor: "#0a0a0a", borderRadius: "50%", animation: "spin-slow 0.6s linear infinite" }} />
              {lang === "uz" ? "Kirilmoqda..." : lang === "ru" ? "Вход..." : "Logging in..."}
            </span>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><HiLockClosed /> {lang === "uz" ? "Kirish" : lang === "ru" ? "Войти" : "Login"}</span>
          )}
        </button>
      </form>

      <div style={{
        marginTop: 28, padding: "14px 16px", borderRadius: 12,
        background: "rgba(212,165,116,0.05)", border: "1px solid rgba(212,165,116,0.15)",
        display: "flex", alignItems: "flex-start", gap: 10,
      }}>
        <HiLightningBolt style={{ color: "#d4a574", fontSize: 16, marginTop: 2, flexShrink: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600 }}>
            {lang === "uz" ? "Demo kirish (Rollarga muvofiq):" : lang === "ru" ? "Демо вход (По ролям):" : "Demo Access (Role-based):"}
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
            🔑 <strong style={{ color: "#fff" }}>Admin:</strong> admin / admin123
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
            👨‍🍳 <strong style={{ color: "#fff" }}>Chef:</strong> chef / chef123
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
            📋 <strong style={{ color: "#fff" }}>Waiter:</strong> waiter / waiter123
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, textAlign: "center" }}>
        <span style={{ color: "rgba(255,255,255,0.15)", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <HiShieldCheck style={{ fontSize: 12 }} /> {lang === "uz" ? "SSL himoyalangan ulanish" : lang === "ru" ? "SSL защищенное соединение" : "SSL Secure Connection"}
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const { lang } = useLanguage();
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse at 30% 20%, rgba(212,165,116,0.06), transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(26,26,46,0.4), transparent 50%), var(--background)",
      padding: 24, position: "relative",
    }}>
      <div className="animate-spin-slow" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 500, height: 500, border: "1px solid rgba(212,165,116,0.03)", borderRadius: "50%", pointerEvents: "none" }} />

      <Link href="/" style={{
        position: "absolute", top: 24, left: 24,
        color: "rgba(255,255,255,0.4)", textDecoration: "none", fontSize: 14,
        display: "flex", alignItems: "center", gap: 6, transition: "color 0.3s",
      }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#d4a574")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
      >
        <HiArrowLeft /> {lang === "uz" ? "Saytga qaytish" : lang === "ru" ? "Вернуться на сайт" : "Back to Site"}
      </Link>

      <Suspense fallback={
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.4)" }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid rgba(212,165,116,0.15)", borderTopColor: "#d4a574", animation: "spin-slow 0.8s linear infinite", margin: "0 auto 16px" }} />
          {lang === "uz" ? "Yuklanmoqda..." : lang === "ru" ? "Загрузка..." : "Loading..."}
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
