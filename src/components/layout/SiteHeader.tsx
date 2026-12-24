"use client";

import Link from "next/link";
import { Search, Languages, PlayCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { localePath } from "@/lib/i18n";
import LogoMark from "@/components/layout/LogoMark";
import { MobileMenu } from "@/components/layout/MobileMenu";

export function SiteHeader() {
  const { language, t, toggleLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link href={localePath(language)} className="flex min-w-0 items-center gap-2 sm:gap-3">
          <LogoMark />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-base font-bold text-slate-900 sm:text-lg">{t.siteName}</span>
            <span className="hidden text-xs text-slate-500 sm:block">{t.tagline}</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Link href={localePath(language, "/videos")} className="btn-ghost hidden px-3 md:inline-flex">
            <PlayCircle className="h-5 w-5" />
            <span>{t.videos}</span>
          </Link>
          <Link href={localePath(language, "/search")} className="btn-ghost px-2.5 max-[359px]:hidden sm:px-3" aria-label={t.search}>
            <Search className="h-5 w-5" />
            <span className="hidden sm:inline">{t.search}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLanguage}
            className="btn-secondary px-2.5 sm:px-3"
            aria-label={t.switchLanguageLabel}
            title={t.switchLanguageLabel}
          >
            <Languages className="hidden h-4 w-4 sm:block" />
            <span>{t.switchLanguage}</span>
          </button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
