import Link from "next/link";
import LogoMark from "@/components/layout/LogoMark";
import { categoriesData, hasContactDetails } from "@/config/site";
import { getDictionary, localePath } from "@/lib/i18n";
import type { Language } from "@/types/news";

export function SiteFooter({ lang }: { lang: Language }) {
  const t = getDictionary(lang);
  const link = "text-emerald-100/75 transition-colors hover:text-white";

  const more = [
    { href: "/about", label: t.about },
    ...(hasContactDetails() ? [{ href: "/contact", label: t.contact }] : []),
    { href: "/other-sources", label: t.otherSources },
  ];

  return (
    <footer className="mt-12 bg-emerald-950 text-emerald-50">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_2fr_1fr]">
        <div>
          <Link href={localePath(lang)} className="inline-flex items-center gap-3">
            <LogoMark className="h-11 w-11 bg-emerald-600 text-base" />
            <span className="text-xl font-bold text-white">{t.siteName}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-emerald-100/70">{t.tagline}</p>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold text-white">{t.categories}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {categoriesData.map((c) => (
              <li key={c.slug}>
                <Link href={localePath(lang, `/category/${c.slug}`)} className={link}>
                  {lang === "ur" ? c.nameUrdu : c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold text-white">{t.more}</p>
          <ul className="space-y-2.5 text-sm">
            {more.map(({ href, label }) => (
              <li key={href}>
                <Link href={localePath(lang, href)} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-emerald-100/60">
        © {new Date().getFullYear()} {t.siteName}. {t.rightsReserved}
      </div>
    </footer>
  );
}
