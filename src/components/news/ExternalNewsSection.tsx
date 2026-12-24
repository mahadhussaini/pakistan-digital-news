import Link from "next/link";
import { ExternalNewsCard } from "@/components/news/ExternalNewsCard";
import type { ExternalNewsItem } from "@/lib/external-news";
import { getDictionary, localePath } from "@/lib/i18n";
import type { Language } from "@/types/news";

/** The labelled "From other sources" block on the home page. Renders nothing when empty. */
export function ExternalNewsSection({ items, lang }: { items: ExternalNewsItem[]; lang: Language }) {
  if (items.length === 0) return null;
  const t = getDictionary(lang);

  return (
    <section aria-labelledby="other-sources-title" className="rounded-2xl border border-slate-200 bg-slate-100/60 p-4 sm:p-6">
      <div className="mb-1 flex items-center justify-between gap-4">
        <h2 id="other-sources-title" className="section-title">
          {t.otherSources}
        </h2>
        <Link href={localePath(lang, "/other-sources")} className="text-sm font-semibold text-emerald-700 hover:underline">
          {t.viewAll}
        </Link>
      </div>
      <p className="mb-4 text-sm text-slate-500">{t.otherSourcesNote}</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ExternalNewsCard key={item.id} item={item} lang={lang} />
        ))}
      </div>
    </section>
  );
}
