"use client";

import { useTranslation } from "@/context/I18nContext";
import type { Locale } from "@/types";

export function LanguageSwitch() {
  const { locale, setLocale, t } = useTranslation();

  const options: { value: Locale; label: string }[] = [
    { value: "en", label: "EN" },
    { value: "id", label: "ID" },
  ];

  return (
    <div
      role="group"
      aria-label={t.common.languageLabel}
      className="inline-flex items-center rounded-full border border-white/90 bg-white/70 p-0.5 text-xs font-semibold shadow-2xs backdrop-blur-md"
    >
      {options.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={active}
            className={`cursor-pointer rounded-full px-3 py-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3B4B75] ${
              active
                ? "bg-[#3B4B75] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
