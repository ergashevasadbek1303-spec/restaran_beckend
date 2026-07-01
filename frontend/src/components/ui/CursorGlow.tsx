"use client";

import React, { useEffect, useState } from "react";

/**
 * Cursor Glow — Luxury restaurant site style
 * Subtle golden glow that follows the cursor on desktop
 */
export default function CursorGlow() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only on desktop
    if (typeof window !== "undefined" && window.innerWidth < 768) return;

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseleave", handleLeave);
    document.addEventListener("mouseenter", handleEnter);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("mouseenter", handleEnter);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: pos.y - 150,
        left: pos.x - 150,
        width: 300,
        height: 300,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(212,165,116,0.03) 0%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 1,
        transition: "top 0.15s ease-out, left 0.15s ease-out, opacity 0.3s",
        opacity: visible ? 1 : 0,
        filter: "blur(30px)",
      }}
    />
  );
}
