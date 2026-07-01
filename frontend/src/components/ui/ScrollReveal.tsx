"use client";

import React from "react";
import { useScrollReveal } from "@/hooks/useAnimations";

interface Props {
  children: React.ReactNode;
  direction?: "up" | "down" | "left" | "right" | "scale";
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScrollReveal wrapper — elements animate in when scrolled into view
 * Inspired by: Nobu, Eleven Madison Park, The French Laundry
 */
export default function ScrollReveal({ children, direction = "up", delay = 0, className, style }: Props) {
  const { ref, isVisible } = useScrollReveal(0.12);

  const transforms: Record<string, string> = {
    up: "translateY(40px)",
    down: "translateY(-40px)",
    left: "translateX(-40px)",
    right: "translateX(40px)",
    scale: "scale(0.92)",
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0) translateX(0) scale(1)" : transforms[direction],
        transition: `opacity 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s, transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}
