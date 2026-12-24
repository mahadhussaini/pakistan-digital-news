"use client";

import Link from "next/link";
import { Languages } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { localePath } from "@/lib/i18n";
import LogoMark from "@/components/layout/LogoMark";

/**
 * Site header: logo and the language switch.
 */
export function SiteHeader() {
  const { language, t, toggleLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-30 shadow-sm">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
      >
        {t.skipToContent}
      </a>

      <div className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4">
          <Link href={localePath(language)} className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <LogoMark className="h-10 w-10 text-base shadow-sm" />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-lg font-bold text-slate-900 sm:text-xl">{t.siteName}</span>
              <span className="hidden truncate text-xs text-slate-500 sm:block">{t.tagline}</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={toggleLanguage}
              className="btn rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-emerald-800 hover:bg-emerald-100"
              aria-label={t.switchLanguageLabel}
              title={t.switchLanguageLabel}
            >
              <Languages className="hidden h-4 w-4 sm:block" />
              <span>{t.switchLanguage}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
