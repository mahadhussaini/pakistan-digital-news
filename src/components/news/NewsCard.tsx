import Link from "next/link";
import { RemoteImage } from "@/components/RemoteImage";
import { categoriesData, siteConfig } from "@/config/site";
import type { Language, NewsArticle } from "@/types/news";
import { localePath, pick } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";

interface NewsCardProps {
  article: NewsArticle;
  lang: Language;
  /**
   * - default: a thumbnail row on phones, an image card from the `sm` width up
   * - feature: always an image card (first story of a section)
   * - compact: a small thumbnail row, for side lists
   * - lead:    the top story, headline over a large image
   */
  variant?: "default" | "feature" | "compact" | "lead";
  priority?: boolean;
}

const accentFor = (slug: string) => categoriesData.find((c) => c.slug === slug)?.accentColor ?? "#047857";

/** Stands in for a missing image: the category's colour with the logo letters, so grids stay even. */
function ImagePlaceholder({ categorySlug, className }: { categorySlug: string; className?: string }) {
  const accent = accentFor(categorySlug);
  return (
    <div
      aria-hidden
      dir="ltr"
      className={cn("flex items-center justify-center font-sans font-bold text-white/25", className)}
      style={{ backgroundImage: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}
    >
      {siteConfig.logoMark}
    </div>
  );
}

/** One article teaser. Works in server and client components. */
export function NewsCard({ article, lang, variant = "default", priority = false }: NewsCardProps) {
  const title = pick(lang, article.titleUrdu, article.title);
  const excerpt = pick(lang, article.excerptUrdu, article.excerpt);
  const category = lang === "ur" ? article.categoryUrdu : article.category;
  const href = localePath(lang, `/news/${article.slug}`);
  const date = formatDate(article.publishedAt, lang);
  const time = <time dateTime={article.publishedAt}>{date}</time>;

  if (variant === "lead") {
    return (
      <Link
        href={href}
        className="group relative flex aspect-[4/5] overflow-hidden rounded-2xl bg-slate-900 shadow-sm sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[26rem]"
      >
        {article.image ? (
          <RemoteImage
            src={article.image}
            alt={article.imageAlt || title}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <ImagePlaceholder categorySlug={article.categorySlug} className="absolute inset-0 text-8xl" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <div className="relative mt-auto p-5 text-white sm:p-8">
          <span className="inline-block rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold">{category}</span>
          <h2 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl lg:text-4xl">{title}</h2>
          {excerpt && <p className="mt-3 hidden max-w-2xl text-white/85 sm:line-clamp-2">{excerpt}</p>}
          <p className="mt-3 text-xs text-white/70">{time}</p>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={href} className="group flex items-start gap-3 py-3">
        <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
          {article.image ? (
            <RemoteImage src={article.image} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <ImagePlaceholder categorySlug={article.categorySlug} className="h-full w-full text-lg" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-3 text-sm font-semibold leading-snug text-slate-900 group-hover:text-emerald-700">
            {title}
          </h3>
          <p className="meta mt-1">{time}</p>
        </div>
      </Link>
    );
  }

  const feature = variant === "feature";

  return (
    <Link
      href={href}
      className={cn(
        "group card card-link flex h-full overflow-hidden",
        feature ? "flex-col" : "gap-3 p-3 sm:flex-col sm:gap-0 sm:p-0"
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-slate-100",
          feature ? "aspect-[16/10] w-full" : "aspect-[4/3] w-28 self-start rounded-lg sm:aspect-[16/10] sm:w-full sm:rounded-none"
        )}
      >
        {article.image ? (
          <RemoteImage
            src={article.image}
            alt={article.imageAlt || title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 112px, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          <ImagePlaceholder categorySlug={article.categorySlug} className="h-full w-full text-2xl sm:text-5xl" />
        )}
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col", feature ? "p-4" : "sm:p-4")}>
        <p className="mb-1.5 flex flex-wrap items-center gap-x-2 text-xs">
          <span className="kicker">{category}</span>
          <span className="text-slate-300" aria-hidden>•</span>
          <span className="meta">{time}</span>
        </p>
        <h3
          className={cn(
            "line-clamp-3 font-bold leading-snug text-slate-900 group-hover:text-emerald-700",
            feature ? "text-lg" : "text-base sm:text-lg"
          )}
        >
          {title}
        </h3>
        {excerpt && (
          <p className={cn("mt-2 text-sm text-slate-600", feature ? "line-clamp-2" : "hidden sm:line-clamp-2")}>{excerpt}</p>
        )}
      </div>
    </Link>
  );
}
