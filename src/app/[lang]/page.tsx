import Link from "next/link";
import { ExternalNewsSection } from "@/components/news/ExternalNewsSection";
import { NewsCard } from "@/components/news/NewsCard";
import { VideoSection } from "@/components/news/VideoSection";
import { getExternalNewsFor } from "@/lib/external-news";
import { categoriesData } from "@/config/site";
import { getAllArticles, getAllVideos } from "@/lib/content";
import type { Metadata } from "next";
import { getDictionary, localePath } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface HomePageProps {
  params: { lang: string };
}

export function generateMetadata({ params }: HomePageProps): Metadata {
  return { alternates: languageAlternates(pageLanguage(params)) };
}

export default async function HomePage({ params }: HomePageProps) {
  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const [articles, videos, external] = await Promise.all([
    getAllArticles(),
    getAllVideos(),
    getExternalNewsFor(lang, 9),
  ]);

  if (articles.length === 0 && videos.length === 0 && external.length === 0) {
    return <p className="container-page py-24 text-center text-slate-500">{t.noNews}</p>;
  }

  // Our own articles and videos (added in the admin panel) come first;
  // outside stories follow in their own labelled section. Each block is
  // left out when it has nothing to show.
  const [lead, ...rest] = articles;
  const latest = rest.slice(0, 6);
  const sections = categoriesData
    .map((category) => ({ category, items: articles.filter((a) => a.categorySlug === category.slug).slice(0, 3) }))
    .filter((s) => s.items.length > 0);

  return (
    <div className="container-page space-y-12">
      {lead && (
        <section className="mx-auto max-w-4xl">
          <NewsCard article={lead} lang={lang} variant="lead" priority />
        </section>
      )}

      {latest.length > 0 && (
        <section>
          <h2 className="section-title mb-4">{t.latest}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((article) => (
              <NewsCard key={article.id} article={article} lang={lang} />
            ))}
          </div>
        </section>
      )}

      <VideoSection videos={videos.slice(0, 3)} lang={lang} />

      <ExternalNewsSection items={external} lang={lang} />

      {sections.map(({ category, items }) => (
        <section key={category.slug}>
          <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200 pb-2">
            <h2 className="section-title">{lang === "ur" ? category.nameUrdu : category.name}</h2>
            <Link href={localePath(lang, `/category/${category.slug}`)} className="text-sm font-semibold text-emerald-700 hover:underline">
              {t.viewAll}
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((article) => (
              <NewsCard key={article.id} article={article} lang={lang} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
