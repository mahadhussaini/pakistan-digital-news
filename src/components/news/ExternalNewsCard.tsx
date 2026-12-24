import { ExternalLink } from "lucide-react";
import type { ExternalNewsItem } from "@/lib/external-news";
import { getDictionary } from "@/lib/i18n";
import { formatDateTime } from "@/lib/utils";
import type { Language } from "@/types/news";

/**
 * A story from another website: headline, short summary and a clearly
 * labelled link to the original. The full article is never shown here.
 * A thumbnail row on phones, an image card from the `sm` width up.
 */
export function ExternalNewsCard({ item, lang }: { item: ExternalNewsItem; lang: Language }) {
  const t = getDictionary(lang);
  const source = lang === "ur" ? item.sourceUrdu || item.source : item.source;
  const readAt = lang === "ur" ? `${source} ${t.readAt}` : `${t.readAt} ${source}`;

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="group card card-link flex h-full gap-3 overflow-hidden p-3 sm:flex-col sm:gap-0 sm:p-0"
    >
      {item.image && (
        // eslint-disable-next-line @next/next/no-img-element -- loaded straight from the publisher, not re-hosted
        <img
          src={item.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-[4/3] w-28 shrink-0 self-start rounded-lg bg-slate-100 object-cover sm:aspect-[16/10] sm:w-full sm:rounded-none"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col sm:p-4" lang={item.language} dir={item.language === "ur" ? "rtl" : "ltr"}>
        <p className="mb-1.5 flex flex-wrap items-center gap-x-2 text-xs">
          <span className="font-semibold text-slate-700">{source}</span>
          <span className="text-slate-300" aria-hidden>•</span>
          <time dateTime={item.publishedAt} className="meta">
            {formatDateTime(item.publishedAt, lang)}
          </time>
        </p>
        <h3 className="line-clamp-3 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-700 sm:text-lg">
          {item.title}
        </h3>
        {item.summary && <p className="mt-2 hidden text-sm text-slate-600 sm:line-clamp-3">{item.summary}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-emerald-700 sm:pt-3 sm:text-sm">
          {readAt}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>
    </a>
  );
}
