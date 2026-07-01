/* ============================================
   Osio Restaurant — Utility / Helper Functions
   ============================================ */

import type { Language } from "@/types";

/** Get localized name from an object with name_uz / name_ru / name_en */
export function getLocalizedName(
  obj: { name_uz: string; name_ru: string; name_en: string },
  lang: Language
): string {
  return obj[`name_${lang}`] || obj.name_uz;
}

/** Get localized description */
export function getLocalizedDescription(
  obj: {
    description_uz: string | null;
    description_ru: string | null;
    description_en: string | null;
  },
  lang: Language
): string {
  return obj[`description_${lang}`] || obj.description_uz || "";
}

/** Format price in UZS */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("uz-UZ").format(price) + " so'm";
}

/** Format date to readable string */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("uz-UZ", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Format time */
export function formatTime(timeString: string): string {
  return timeString.slice(0, 5);
}

/** Truncate text */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/** cn — classnames merge helper */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
