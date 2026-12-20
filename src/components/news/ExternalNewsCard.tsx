import { ExternalLink } from "lucide-react";
import type { ExternalNewsItem } from "@/lib/external-news";
import { getDictionary } from "@/lib/i18n";
import { formatDateTime } from "@/lib/utils";
import type { Language } from "@/types/news";

/**
 * A story from another website: headline, short summary and a clearly
 * labelled link to the original. The full article is never shown here.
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
      className="group card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md"
    >
      {item.image && (
        // eslint-disable-next-line @next/next/no-img-element -- loaded straight from the publisher, not re-hosted
        <img
          src={item.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-[16/10] w-full bg-slate-100 object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-4" lang={item.language} dir={item.language === "ur" ? "rtl" : "ltr"}>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">{source}</span>
          <span className="text-slate-300">•</span>
          <time dateTime={item.publishedAt} className="text-slate-500">
            {formatDateTime(item.publishedAt, lang)}
          </time>
        </div>
        <h3 className="line-clamp-3 text-lg font-bold text-slate-900 group-hover:text-emerald-700">{item.title}</h3>
        {item.summary && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.summary}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-emerald-700">
          {readAt}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>
    </a>
  );
}
