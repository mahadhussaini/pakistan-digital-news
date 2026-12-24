import type { Metadata } from "next";
import Link from "next/link";
import { ExternalNewsSection } from "@/components/news/ExternalNewsSection";
import { NewsCard } from "@/components/news/NewsCard";
import { categoriesData } from "@/config/site";
import { getAllArticles } from "@/lib/content";
import { getExternalNewsFor } from "@/lib/external-news";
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
  const [articles, external] = await Promise.all([
    getAllArticles(),
    getExternalNewsFor(lang, 9),
  ]);

  if (articles.length === 0 && external.length === 0) {
    return <p className="container-page py-24 text-center text-slate-500">{t.noNews}</p>;
  }

  // Our own articles (added in the admin panel) come first;
  // outside stories follow in their own labelled section. Each block is
  // left out when it has nothing to show.
  //
  // Top: the newest story large, the next few in a list beside it.
  // Then more stories in a grid, outside stories, and one block per section.
  const [lead, ...rest] = articles;
  const sideList = rest.slice(0, 4);
  const moreNews = rest.slice(4, 10);
  const sections = categoriesData
    .map((category) => ({ category, items: articles.filter((a) => a.categorySlug === category.slug).slice(0, 3) }))
    .filter((s) => s.items.length > 0);

  return (
    <div className="container-page space-y-10 sm:space-y-14">
      {lead && (
        <section className={sideList.length > 0 ? "grid gap-6 lg:grid-cols-3" : "mx-auto max-w-4xl"}>
          <div className="lg:col-span-2">
            <NewsCard article={lead} lang={lang} variant="lead" priority />
          </div>
          {sideList.length > 0 && (
            <aside aria-labelledby="latest-title" className="card p-4 sm:p-5">
              <h2 id="latest-title" className="section-title text-lg sm:text-xl">
                {t.latest}
              </h2>
              <ul className="mt-2 divide-y divide-slate-100">
                {sideList.map((article) => (
                  <li key={article.id}>
                    <NewsCard article={article} lang={lang} variant="compact" />
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </section>
      )}

      {moreNews.length > 0 && (
        <section aria-labelledby="more-news-title">
          <div className="section-head">
            <h2 id="more-news-title" className="section-title">{t.moreNews}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {moreNews.map((article) => (
              <NewsCard key={article.id} article={article} lang={lang} />
            ))}
          </div>
        </section>
      )}

      <ExternalNewsSection items={external} lang={lang} />

      {sections.length > 0 && (
        <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ category, items: [first, ...others] }) => (
            <section key={category.slug} aria-labelledby={`section-${category.slug}`}>
              <div className="section-head">
                <h2 id={`section-${category.slug}`} className="section-title text-lg sm:text-xl">
                  {lang === "ur" ? category.nameUrdu : category.name}
                </h2>
                <Link href={localePath(lang, `/category/${category.slug}`)} className="section-link">
                  {t.viewAll}
                </Link>
              </div>
              {/* Wrapped so the card's h-full doesn't stretch it to the whole grid cell. */}
              <div>
                <NewsCard article={first} lang={lang} variant="feature" />
              </div>
              {others.length > 0 && (
                <ul className="mt-1 divide-y divide-slate-200">
                  {others.map((article) => (
                    <li key={article.id}>
                      <NewsCard article={article} lang={lang} variant="compact" />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
