import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export default function NotFound() {
  const lang = getLanguage();
  const t = getDictionary(lang);

  return (
    <>
      <SiteHeader />
      <main className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
        <p className="text-6xl font-bold text-emerald-700">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{t.notFoundTitle}</h1>
        <p className="mt-2 text-slate-600">{t.notFoundText}</p>
        <Link href="/" className="btn-primary mt-6">
          {t.backHome}
        </Link>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
