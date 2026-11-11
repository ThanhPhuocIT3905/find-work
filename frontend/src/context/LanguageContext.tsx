"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import viMessages from "@/messages/vi.json";
import enMessages from "@/messages/en.json";

export type Locale = "vi" | "en";

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

const MESSAGES_RECORD: Record<Locale, Record<string, unknown>> = {
  vi: viMessages,
  en: enMessages,
};

const STORAGE_KEY = "findwork_locale";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");
  const [isInitialized, setIsInitialized] = useState(false);

  // Đọc ngôn ngữ đã lưu từ localStorage sau khi React hoàn tất bước Hydration
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedLocale = localStorage.getItem(STORAGE_KEY) as Locale | null;
        if (savedLocale === "vi" || savedLocale === "en") {
          React.startTransition(() => {
            setLocaleState(savedLocale);
          });
          document.documentElement.lang = savedLocale;
        }
      } catch {
        // Bỏ qua lỗi nếu môi trường không có localStorage
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
      document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
      document.documentElement.lang = newLocale;
    } catch {
      // Bỏ qua
    }
  };

  const currentMessages = MESSAGES_RECORD[locale] || viMessages;

  return (
    <LanguageContext.Provider value={{ locale, setLocale }}>
      <NextIntlClientProvider
        locale={locale}
        messages={currentMessages}
        timeZone="Asia/Ho_Chi_Minh"
      >
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}

// Hook để các component con lấy thông tin ngôn ngữ và hàm đổi ngôn ngữ
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage phải được sử dụng bên trong LanguageProvider");
  }
  return context;
}
