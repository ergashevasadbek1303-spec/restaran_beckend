"use client";

import React, { useState, useEffect } from "react";

export default function PageLoader() {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setLoading(false), 500);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#0a0a0a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        transition: "opacity 0.5s ease",
        opacity: fadeOut ? 0 : 1,
        pointerEvents: fadeOut ? "none" : "auto",
      }}
    >
      {/* Logo */}
      <div style={{
        fontSize: 48,
        fontFamily: "'Playfair Display', serif",
        fontWeight: 700,
        background: "linear-gradient(135deg, #d4a574, #e8c9a0, #d4a574)",
        backgroundSize: "200% auto",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        animation: "shimmer 2s linear infinite",
      }}>
        Osio
      </div>

      {/* Loading bar */}
      <div style={{
        width: 120,
        height: 2,
        background: "rgba(255,255,255,0.06)",
        borderRadius: 2,
        overflow: "hidden",
      }}>
        <div style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(90deg, transparent, #d4a574, transparent)",
          animation: "loader-slide 1.2s ease infinite",
        }} />
      </div>

      {/* Subtitle */}
      <div style={{
        fontSize: 11,
        color: "rgba(255,255,255,0.25)",
        letterSpacing: 4,
        textTransform: "uppercase",
      }}>
        Restaurant
      </div>
    </div>
  );
}
