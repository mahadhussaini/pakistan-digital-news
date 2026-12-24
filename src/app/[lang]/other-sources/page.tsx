import type { Metadata } from "next";
import Link from "next/link";
import { ExternalNewsCard } from "@/components/news/ExternalNewsCard";
import { getExternalNewsFor } from "@/lib/external-news";
import { getDictionary, localePath } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

interface OtherSourcesPageProps {
  params: { lang: string };
  searchParams: { source?: string };
}

export function generateMetadata({ params }: OtherSourcesPageProps): Metadata {
  const lang = pageLanguage(params);
  return {
    title: getDictionary(lang).otherSources,
    alternates: languageAlternates(lang, "/other-sources"),
    // These stories belong to other publishers; keep this page out of search results.
    robots: { index: false, follow: true },
  };
}

export default async function OtherSourcesPage({ params, searchParams }: OtherSourcesPageProps) {
  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const all = await getExternalNewsFor(lang);

  const sources = Array.from(new Map(all.map((i) => [i.source, lang === "ur" ? i.sourceUrdu || i.source : i.source])));
  const selected = sources.some(([name]) => name === searchParams.source) ? searchParams.source : undefined;
  const items = selected ? all.filter((i) => i.source === selected) : all;

  const chip = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
      active ? "bg-emerald-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
    );

  return (
    <div className="container-page">
      <h1 className="text-3xl font-bold text-slate-900">{t.otherSources}</h1>
      <p className="mt-2 max-w-3xl text-slate-600">{t.otherSourcesNote}</p>

      {all.length === 0 ? (
        <p className="card mt-8 p-10 text-center text-slate-500">{t.noOtherNews}</p>
      ) : (
        <>
          <nav className="mt-6 flex flex-wrap gap-2" aria-label={t.allSources}>
            <Link href={localePath(lang, "/other-sources")} className={chip(!selected)} aria-current={!selected ? "page" : undefined}>
              {t.allSources}
            </Link>
            {sources.map(([name, label]) => (
              <Link
                key={name}
                href={`${localePath(lang, "/other-sources")}?source=${encodeURIComponent(name)}`}
                className={chip(selected === name)}
                aria-current={selected === name ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ExternalNewsCard key={item.id} item={item} lang={lang} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
