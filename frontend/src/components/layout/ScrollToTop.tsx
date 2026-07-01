"use client";

import React, { useState, useEffect } from "react";
import { HiArrowUp } from "react-icons/hi";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrollTop > 400);
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      style={{
        position: "fixed",
        bottom: 90,
        right: 24,
        zIndex: 90,
        width: 48,
        height: 48,
        borderRadius: "50%",
        background: "rgba(26,26,46,0.9)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(212,165,116,0.2)",
        color: "#d4a574",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 20,
        transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.8)",
        pointerEvents: visible ? "auto" : "none",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(212,165,116,0.15)";
        e.currentTarget.style.borderColor = "rgba(212,165,116,0.4)";
        e.currentTarget.style.transform = "translateY(-4px) scale(1.1)";
        e.currentTarget.style.boxShadow = "0 8px 30px rgba(212,165,116,0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(26,26,46,0.9)";
        e.currentTarget.style.borderColor = "rgba(212,165,116,0.2)";
        e.currentTarget.style.transform = visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.8)";
        e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.3)";
      }}
    >
      {/* Progress ring */}
      <svg
        style={{
          position: "absolute",
          inset: -2,
          width: 52,
          height: 52,
          transform: "rotate(-90deg)",
        }}
      >
        <circle
          cx="26"
          cy="26"
          r="23"
          fill="none"
          stroke="rgba(212,165,116,0.1)"
          strokeWidth="2"
        />
        <circle
          cx="26"
          cy="26"
          r="23"
          fill="none"
          stroke="#d4a574"
          strokeWidth="2"
          strokeDasharray={`${2 * Math.PI * 23}`}
          strokeDashoffset={`${2 * Math.PI * 23 * (1 - progress / 100)}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.15s" }}
        />
      </svg>
      <HiArrowUp />
    </button>
  );
}
