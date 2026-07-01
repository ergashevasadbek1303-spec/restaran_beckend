"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { Language } from "@/types";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

/* ─── Translations dictionary ─────────────── */
const translations: Record<string, Record<Language, string>> = {
  // Navbar
  "nav.home": { uz: "Bosh sahifa", ru: "Главная", en: "Home" },
  "nav.menu": { uz: "Menyu", ru: "Меню", en: "Menu" },
  "nav.reservation": { uz: "Bron qilish", ru: "Бронирование", en: "Reservation" },
  "nav.about": { uz: "Biz haqimizda", ru: "О нас", en: "About Us" },
  "nav.contact": { uz: "Aloqa", ru: "Контакт", en: "Contact" },

  // Hero
  "hero.title": { uz: "Mazali taomlar dunyosiga xush kelibsiz", ru: "Добро пожаловать в мир вкусной еды", en: "Welcome to the world of delicious food" },
  "hero.subtitle": { uz: "Osio Restaurant — zamonaviy va an'anaviy taomlarning uyg'unligi", ru: "Osio Restaurant — сочетание современной и традиционной кухни", en: "Osio Restaurant — a blend of modern and traditional cuisine" },
  "hero.cta.menu": { uz: "Menyuni ko'rish", ru: "Смотреть меню", en: "View Menu" },
  "hero.cta.reserve": { uz: "Stol band qilish", ru: "Забронировать стол", en: "Book a Table" },

  // Featured
  "featured.title": { uz: "Maxsus taomlar", ru: "Специальные блюда", en: "Featured Dishes" },
  "featured.subtitle": { uz: "Eng yaxshi tanlovlarimiz", ru: "Наши лучшие предложения", en: "Our best selections" },

  // About Preview
  "about.preview.title": { uz: "Bizning hikoyamiz", ru: "Наша история", en: "Our Story" },
  "about.preview.text": {
    uz: "Osio Restaurant — bu nafaqat ovqat, balki tajriba. Biz har bir taomni sevgi bilan tayyorlaymiz va har bir mehmonni oilamizning bir qismi deb bilamiz.",
    ru: "Osio Restaurant — это не просто еда, а опыт. Мы готовим каждое блюдо с любовью и считаем каждого гостя частью нашей семьи.",
    en: "Osio Restaurant is not just about food, it's about experience. We prepare every dish with love and consider every guest a part of our family."
  },
  "about.preview.cta": { uz: "Batafsil", ru: "Подробнее", en: "Learn More" },

  // Reservation CTA
  "reserve.cta.title": { uz: "Stolni hozir band qiling", ru: "Забронируйте стол прямо сейчас", en: "Book Your Table Now" },
  "reserve.cta.text": { uz: "Unutilmas kechani biz bilan o'tkazing", ru: "Проведите незабываемый вечер с нами", en: "Spend an unforgettable evening with us" },

  // Menu page
  "menu.title": { uz: "Bizning menyu", ru: "Наше меню", en: "Our Menu" },
  "menu.all": { uz: "Barchasi", ru: "Все", en: "All" },
  "menu.unavailable": { uz: "Mavjud emas", ru: "Нет в наличии", en: "Unavailable" },

  // Reservation page
  "reservation.title": { uz: "Stol band qilish", ru: "Бронирование стола", en: "Book a Table" },
  "reservation.name": { uz: "Ismingiz", ru: "Ваше имя", en: "Your Name" },
  "reservation.phone": { uz: "Telefon raqam", ru: "Номер телефона", en: "Phone Number" },
  "reservation.email": { uz: "Email (ixtiyoriy)", ru: "Email (необязательно)", en: "Email (optional)" },
  "reservation.date": { uz: "Sana", ru: "Дата", en: "Date" },
  "reservation.time": { uz: "Vaqt", ru: "Время", en: "Time" },
  "reservation.guests": { uz: "Mehmonlar soni", ru: "Количество гостей", en: "Number of Guests" },
  "reservation.special": { uz: "Maxsus so'rov (ixtiyoriy)", ru: "Особые пожелания (необязательно)", en: "Special Requests (optional)" },
  "reservation.submit": { uz: "Band qilish", ru: "Забронировать", en: "Book Now" },
  "reservation.success": { uz: "Bron muvaffaqiyatli amalga oshirildi!", ru: "Бронирование успешно выполнено!", en: "Reservation successfully made!" },

  // Contact page
  "contact.title": { uz: "Biz bilan bog'laning", ru: "Свяжитесь с нами", en: "Contact Us" },
  "contact.name": { uz: "Ismingiz", ru: "Ваше имя", en: "Your Name" },
  "contact.email": { uz: "Email", ru: "Email", en: "Email" },
  "contact.subject": { uz: "Mavzu", ru: "Тема", en: "Subject" },
  "contact.message": { uz: "Xabar", ru: "Сообщение", en: "Message" },
  "contact.submit": { uz: "Yuborish", ru: "Отправить", en: "Send Message" },
  "contact.success": { uz: "Xabar muvaffaqiyatli yuborildi!", ru: "Сообщение успешно отправлено!", en: "Message sent successfully!" },
  "contact.address": { uz: "Manzil", ru: "Адрес", en: "Address" },
  "contact.phone": { uz: "Telefon", ru: "Телефон", en: "Phone" },
  "contact.hours": { uz: "Ish vaqti", ru: "Рабочие часы", en: "Working Hours" },

  // About page
  "about.title": { uz: "Biz haqimizda", ru: "О нас", en: "About Us" },
  "about.text1": {
    uz: "Osio Restaurant 2020-yilda tashkil etilgan zamonaviy restoran bo'lib, an'anaviy O'zbek oshxonasi va jahon oshxonasi taomlarini eng sifatli xizmat ko'rsatish bilan birlashtiradi.",
    ru: "Osio Restaurant — современный ресторан, основанный в 2020 году, который сочетает традиционную узбекскую кухню с мировой кухней и предоставляет обслуживание высочайшего качества.",
    en: "Osio Restaurant is a modern restaurant founded in 2020 that combines traditional Uzbek cuisine with world cuisine and provides the highest quality service."
  },
  "about.text2": {
    uz: "Bizning maqsadimiz — har bir mehmon uchun unutilmas tajriba yaratish. Biz faqat eng yangi va sifatli mahsulotlardan foydalanamiz.",
    ru: "Наша цель — создать незабываемый опыт для каждого гостя. Мы используем только самые свежие и качественные продукты.",
    en: "Our goal is to create an unforgettable experience for every guest. We use only the freshest and highest quality ingredients."
  },

  // Footer
  "footer.rights": { uz: "Barcha huquqlar himoyalangan", ru: "Все права защищены", en: "All rights reserved" },
  "footer.address": { uz: "Toshkent shahri, Amir Temur ko'chasi 1", ru: "г. Ташкент, ул. Амира Темура 1", en: "1 Amir Temur St, Tashkent" },
  "footer.admin": { uz: "Boshqaruv paneli", ru: "Панель управления", en: "Admin Panel" },

  // Common
  "common.loading": { uz: "Yuklanmoqda...", ru: "Загрузка...", en: "Loading..." },
  "common.error": { uz: "Xatolik yuz berdi", ru: "Произошла ошибка", en: "An error occurred" },
  "common.save": { uz: "Saqlash", ru: "Сохранить", en: "Save" },
  "common.cancel": { uz: "Bekor qilish", ru: "Отмена", en: "Cancel" },
  "common.delete": { uz: "O'chirish", ru: "Удалить", en: "Delete" },
  "common.edit": { uz: "Tahrirlash", ru: "Редактировать", en: "Edit" },
  "common.add": { uz: "Qo'shish", ru: "Добавить", en: "Add" },
  "common.search": { uz: "Qidirish", ru: "Поиск", en: "Search" },
  "common.actions": { uz: "Amallar", ru: "Действия", en: "Actions" },
};

const LanguageContext = createContext<LanguageContextType>({
  lang: "uz",
  setLang: () => {},
  t: () => "",
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("uz");

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== "undefined") {
      localStorage.setItem("osio_lang", newLang);
    }
  }, []);

  // Load saved language on mount
  React.useEffect(() => {
    const saved = localStorage.getItem("osio_lang") as Language | null;
    if (saved && ["uz", "ru", "en"].includes(saved)) {
      setLangState(saved);
    }
  }, []);

  const t = useCallback(
    (key: string): string => {
      return translations[key]?.[lang] || key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
