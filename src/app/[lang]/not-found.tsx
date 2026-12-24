"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { localePath } from "@/lib/i18n";

/** Shown inside the site layout, in the language of the address that was not found. */
export default function NotFound() {
  const { language, t } = useLanguage();

  return (
    <div className="container-page flex flex-1 flex-col items-center justify-center py-16 text-center">
      <p className="text-6xl font-bold text-emerald-700">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">{t.notFoundTitle}</h1>
      <p className="mt-2 text-slate-600">{t.notFoundText}</p>
      <Link href={localePath(language)} className="btn-primary mt-6">
        {t.backHome}
      </Link>
    </div>
  );
}
