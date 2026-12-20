"use client";

import React, { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Language } from "@/types/news";
import { LANGUAGE_COOKIE, dirFor, getDictionary, type Dictionary } from "@/lib/i18n";

interface LanguageContextType {
  language: Language;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [, startTransition] = useTransition();

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.cookie = `${LANGUAGE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = lang;
    document.documentElement.dir = dirFor(lang);
    // Re-render server components in the new language.
    startTransition(() => router.refresh());
  };

  const toggleLanguage = () => setLanguage(language === "ur" ? "en" : "ur");

  return (
    <LanguageContext.Provider
      value={{ language, dir: dirFor(language), t: getDictionary(language), setLanguage, toggleLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
