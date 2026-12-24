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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">{lang === "ur" ? category.nameUrdu : category.name}</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {lang === "ur" ? category.descriptionUrdu : category.description}
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {articles.length} {t.storiesCount}
        </p>
      </div>

      {articles.length === 0 ? (
        <p className="card p-10 text-center text-slate-500">{t.noArticles}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, i) => (
            <NewsCard key={article.id} article={article} lang={lang} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
