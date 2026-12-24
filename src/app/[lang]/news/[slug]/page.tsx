import type { Metadata } from "next";
import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleShare } from "@/components/article/ArticleShare";
import { NewsCard } from "@/components/news/NewsCard";
import { siteConfig } from "@/config/site";
import { bodyForLanguage } from "@/lib/article-body";
import { getAdminSession } from "@/lib/auth";
import { getArticleBySlug, getArticleForPreview, getRelatedArticles } from "@/lib/content";
import { getDictionary, localePath, pick } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";
import { publishState } from "@/lib/publishing";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

interface ArticlePageProps {
  params: { lang: string; slug: string };
}

/**
 * The article to show: a live one for everybody, or a draft or scheduled one
 * as a preview for a signed-in admin. Null means "page not found".
 */
async function loadArticle(slug: string): Promise<{ article: NewsArticle; preview: boolean } | null> {
  const live = await getArticleBySlug(slug);
  if (live) return { article: live, preview: false };

  // Only check the admin session for articles that are not live, so normal visits stay cheap.
  const unpublished = await getArticleForPreview(slug);
  if (unpublished && (await getAdminSession())) return { article: unpublished, preview: true };
  return null;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const found = await loadArticle(params.slug);
  if (!found) return {};
  const { article, preview } = found;

  const lang = pageLanguage(params);
  const title = pick(lang, article.titleUrdu, article.title);
  const description = pick(lang, article.excerptUrdu, article.excerpt);

  return {
    title,
    description,
    // A preview must never be indexed or shared as if it were live.
    ...(preview ? { robots: { index: false, follow: false } } : {}),
    alternates: languageAlternates(lang, `/news/${article.slug}`),
    openGraph: {
      type: "article",
      title,
      description,
      url: `${siteConfig.url}${localePath(lang, `/news/${article.slug}`)}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      images: article.image ? [{ url: article.image, alt: title }] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const found = await loadArticle(params.slug);
  if (!found) notFound();
  const { article, preview } = found;

  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const related = await getRelatedArticles(article, 3);

  const title = pick(lang, article.titleUrdu, article.title);
  const excerpt = pick(lang, article.excerptUrdu, article.excerpt);
  const author = pick(lang, article.author.nameUrdu, article.author.name);
  const category = lang === "ur" ? article.categoryUrdu : article.category;
  const caption = pick(lang, article.imageCaptionUrdu, article.imageCaption);
  const body = bodyForLanguage(article.content, lang);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    description: excerpt,
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    inLanguage: lang,
    author: { "@type": "Person", name: author },
    publisher: { "@type": "NewsMediaOrganization", name: siteConfig.name },
  };

  return (
    <div className="container-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />

      <article className="mx-auto max-w-3xl">
        {preview && (
          <p role="status" className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="font-semibold">
              {publishState(article) === "draft"
                ? t.previewDraft
                : `${t.previewScheduled} ${formatDateTime(article.publishedAt, lang)}`}
            </span>{" "}
            {t.previewAdminOnly}
          </p>
        )}

        <Link
          href={localePath(lang, `/category/${article.categorySlug}`)}
          className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
        >
          {category}
        </Link>

        <h1 className="mt-3 text-balance text-3xl font-bold leading-tight text-slate-900 sm:text-4xl sm:leading-tight">{title}</h1>
        {excerpt && <p className="mt-4 text-lg leading-relaxed text-slate-600 sm:text-xl">{excerpt}</p>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
          <p className="text-sm text-slate-600">
            {t.by} <span className="font-semibold text-slate-900">{author}</span>
            <span className="mx-2 text-slate-300" aria-hidden>•</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, lang)}</time>
          </p>
          <ArticleShare title={title} />
        </div>

        {article.image && (
          <figure className="mt-6">
            <div className="relative -mx-4 aspect-[16/9] overflow-hidden bg-slate-100 sm:mx-0 sm:rounded-xl">
              <RemoteImage
                src={article.image}
                alt={article.imageAlt || title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
            {caption && <figcaption className="mt-2 text-sm text-slate-500">{caption}</figcaption>}
          </figure>
        )}

        <div className="mt-8 space-y-6 text-lg leading-loose text-slate-800 sm:text-xl sm:leading-loose">
          {body.map((block, i) => {
            switch (block.type) {
              case "heading":
                return (
                  <h2 key={i} className="pt-4 text-2xl font-bold text-slate-900">
                    {block.text}
                  </h2>
                );
              case "quote":
                return (
                  <blockquote key={i} className="border-s-4 border-emerald-600 bg-emerald-50/60 px-5 py-4 text-slate-800">
                    <p className="whitespace-pre-line">{block.text}</p>
                    {block.attribution && (
                      <cite className="mt-2 block text-sm not-italic text-slate-600">— {block.attribution}</cite>
                    )}
                  </blockquote>
                );
              case "image":
                return (
                  <figure key={i}>
                    <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100">
                      <RemoteImage
                        src={block.src}
                        alt={block.alt || block.caption || ""}
                        fill
                        sizes="(max-width: 768px) 100vw, 768px"
                        className="object-cover"
                      />
                    </div>
                    {block.caption && <figcaption className="mt-2 text-sm text-slate-500">{block.caption}</figcaption>}
                  </figure>
                );
              default:
                return (
                  <p key={i} className="whitespace-pre-line">
                    {block.text}
                  </p>
                );
            }
          })}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16">
          <div className="section-head">
            <h2 id="related-title" className="section-title">{t.related}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {related.map((item) => (
              <NewsCard key={item.id} article={item} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
