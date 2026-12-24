import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import type { Language, NewsArticle } from "@/types/news";
import { localePath, pick } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

interface NewsCardProps {
  article: NewsArticle;
  lang: Language;
  variant?: "default" | "lead" | "compact";
  priority?: boolean;
}

/** One article teaser. Works in server and client components. */
export function NewsCard({ article, lang, variant = "default", priority = false }: NewsCardProps) {
  const title = pick(lang, article.titleUrdu, article.title);
  const excerpt = pick(lang, article.excerptUrdu, article.excerpt);
  const category = lang === "ur" ? article.categoryUrdu : article.category;
  const href = localePath(lang, `/news/${article.slug}`);
  const date = formatDate(article.publishedAt, lang);

  if (variant === "compact") {
    return (
      <Link href={href} className="group flex gap-3 py-3">
        {article.image && (
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            <RemoteImage src={article.image} alt="" fill sizes="80px" className="object-cover" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-emerald-700">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">{date}</p>
        </div>
      </Link>
    );
  }

  const lead = variant === "lead";

  return (
    <Link href={href} className="group card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      {article.image && (
        <div className={`relative w-full bg-slate-100 ${lead ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
          <RemoteImage
            src={article.image}
            alt={article.imageAlt || title}
            fill
            priority={priority}
            sizes={lead ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover"
          />
        </div>
      )}
      <div className={`flex flex-1 flex-col ${lead ? "p-5 sm:p-6" : "p-4"}`}>
        <div className="mb-2 flex items-center gap-2 text-xs">
          <span className="font-semibold text-emerald-700">{category}</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500">{date}</span>
        </div>
        <h3
          className={`font-bold text-slate-900 group-hover:text-emerald-700 ${
            lead ? "text-2xl sm:text-3xl" : "line-clamp-2 text-lg"
          }`}
        >
          {title}
        </h3>
        {excerpt && (
          <p className={`mt-2 text-slate-600 ${lead ? "text-base" : "line-clamp-2 text-sm"}`}>{excerpt}</p>
        )}
      </div>
    </Link>
  );
}
