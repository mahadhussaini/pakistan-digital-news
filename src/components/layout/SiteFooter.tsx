import Link from "next/link";
import { categoriesData, hasContactDetails } from "@/config/site";
import { getDictionary, localePath } from "@/lib/i18n";
import type { Language } from "@/types/news";

export function SiteFooter({ lang }: { lang: Language }) {
  const t = getDictionary(lang);

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-slate-900">{t.siteName}</p>
          <p className="mt-1 text-sm text-slate-500">{t.tagline}</p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-slate-900">{t.categories}</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {categoriesData.map((c) => (
              <li key={c.slug}>
                <Link href={localePath(lang, `/category/${c.slug}`)} className="text-slate-600 hover:text-emerald-700">
                  {lang === "ur" ? c.nameUrdu : c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-slate-900">{t.more}</p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href={localePath(lang, "/about")} className="text-slate-600 hover:text-emerald-700">{t.about}</Link>
            </li>
            {hasContactDetails() && (
              <li>
                <Link href={localePath(lang, "/contact")} className="text-slate-600 hover:text-emerald-700">{t.contact}</Link>
              </li>
            )}
            <li>
              <Link href={localePath(lang, "/videos")} className="text-slate-600 hover:text-emerald-700">{t.videos}</Link>
            </li>
            <li>
              <Link href={localePath(lang, "/other-sources")} className="text-slate-600 hover:text-emerald-700">{t.otherSources}</Link>
            </li>
            <li>
              <Link href={localePath(lang, "/search")} className="text-slate-600 hover:text-emerald-700">{t.search}</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {t.siteName}. {t.rightsReserved}
      </div>
    </footer>
  );
}
