"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll Reveal Hook — Nobu/Eleven Madison Park style
 * Elements animate in when they enter the viewport
 */
export function useScrollReveal(threshold = 0.15) {
  const ref = useRef<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Safety fallback: if for some reason IntersectionObserver doesn't fire,
    // we make the element visible after 1 second so content is never lost.
    const safetyTimeout = setTimeout(() => {
      setIsVisible(true);
    }, 1000);

    if (typeof window === "undefined" || !window.IntersectionObserver) {
      setIsVisible(true);
      clearTimeout(safetyTimeout);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          clearTimeout(safetyTimeout);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => {
      clearTimeout(safetyTimeout);
      observer.disconnect();
    };
  }, [threshold]);

  return { ref, isVisible };
}

/**
 * Animated Counter Hook — counts from 0 to target
 */
export function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    let startTime: number;
    let animFrame: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        animFrame = requestAnimationFrame(step);
      }
    };

    animFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrame);
  }, [target, duration, start]);

  return count;
}

/**
 * Typewriter Hook — types text character by character
 */
export function useTypewriter(text: string, speed = 50, startDelay = 500) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        if (i < text.length) {
          setDisplayed(text.slice(0, i + 1));
          i++;
        } else {
          setDone(true);
          clearInterval(interval);
        }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timer);
  }, [text, speed, startDelay]);

  return { displayed, done };
}
