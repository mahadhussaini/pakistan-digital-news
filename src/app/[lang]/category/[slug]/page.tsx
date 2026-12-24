import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/news/NewsCard";
import { getArticlesByCategory, getCategoryBySlug } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface CategoryPageProps {
  params: { lang: string; slug: string };
}

export function generateMetadata({ params }: CategoryPageProps): Metadata {
  const category = getCategoryBySlug(params.slug);
  if (!category) return {};
  const lang = pageLanguage(params);
  const ur = lang === "ur";
  return {
    title: ur ? category.nameUrdu : category.name,
    description: ur ? category.descriptionUrdu : category.description,
    alternates: languageAlternates(lang, `/category/${category.slug}`),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const category = getCategoryBySlug(params.slug);
  if (!category) notFound();

  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const articles = await getArticlesByCategory(category.slug);

  return (
    <div className="container-page">
      <header
        className="mb-8 rounded-2xl border-s-[6px] bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-7"
        style={{ borderInlineStartColor: category.accentColor }}
      >
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">{lang === "ur" ? category.nameUrdu : category.name}</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {lang === "ur" ? category.descriptionUrdu : category.description}
        </p>
        <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {articles.length} {t.storiesCount}
        </p>
      </header>

      {articles.length === 0 ? (
        <p className="card p-10 text-center text-slate-500">{t.noArticles}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {articles.map((article, i) => (
            <NewsCard key={article.id} article={article} lang={lang} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
