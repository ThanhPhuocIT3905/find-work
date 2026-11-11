"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage, type Locale } from "@/context/LanguageContext";
import { useMounted } from "@/lib/use-mounted";
import { Globe, Check, ChevronDown } from "lucide-react";

interface LanguageOption {
  code: Locale;
  label: string;
  flag: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "en", label: "English", flag: "🇺🇸" },
];

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-8 w-16 items-center justify-center rounded-lg border border-line bg-canvas opacity-60" />
    );
  }

  const current = LANGUAGES.find((item) => item.code === locale) || LANGUAGES[0];

  const handleSelect = (code: Locale) => {
    setLocale(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Chọn ngôn ngữ / Select language"
        aria-expanded={open}
        className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand focus:outline-none"
      >
        <span className="text-sm">{current.flag}</span>
        <span className="uppercase">{current.code}</span>
        <ChevronDown
          className={`h-3 w-3 text-muted transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-36 origin-top-right rounded-xl border border-line bg-white p-1 shadow-lg ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95">
          {LANGUAGES.map((item) => {
            const isSelected = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelect(item.code)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
                  isSelected
                    ? "bg-sky font-semibold text-brand"
                    : "text-ink-soft hover:bg-slate-50 hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="text-sm">{item.flag}</span>
                  <span>{item.label}</span>
                </span>
                {isSelected && <Check className="h-3.5 w-3.5 text-brand" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}