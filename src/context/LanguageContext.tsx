"use client";

import React, { createContext, useContext, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Language } from "@/types/news";
import { LANGUAGE_COOKIE, dirFor, getDictionary, localePath, splitLocalePath, type Dictionary } from "@/lib/i18n";

interface LanguageContextType {
  language: Language;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * `language` comes from the server: from the address on public pages
 * (/ur/..., /en/...), from the cookie in the admin panel.
 */
export function LanguageProvider({ language, children }: { language: Language; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const setLanguage = (lang: Language) => {
    if (lang === language) return;
    document.cookie = `${LANGUAGE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;

    const { lang: current, path } = splitLocalePath(pathname);
    if (current) {
      // Public page: open the same page, with the same filters, in the other language.
      router.push(localePath(lang, path) + window.location.search);
    } else {
      // Admin panel: re-render it with the new cookie.
      startTransition(() => router.refresh());
    }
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
