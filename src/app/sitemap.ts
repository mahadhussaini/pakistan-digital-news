import { MetadataRoute } from "next";
import { siteConfig, categoriesData, hasContactDetails } from "@/config/site";
import { getAllArticles } from "@/lib/content";
import { DEFAULT_LANGUAGE, LANGUAGES, localePath } from "@/lib/i18n";

// Built on each request so new articles appear straight away.
export const dynamic = "force-dynamic";

type Entry = MetadataRoute.Sitemap[number];
type Page = { path: string } & Omit<Entry, "url" | "alternates">;

const absolute = (path: string) => `${siteConfig.url}${path}`;

/** One entry per language for a page, each listing the page in every language (hreflang). */
function inEveryLanguage({ path, ...rest }: Page): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LANGUAGES.map((lang) => [lang, absolute(localePath(lang, path))])),
    "x-default": absolute(localePath(DEFAULT_LANGUAGE, path)),
  };
  return LANGUAGES.map((lang) => ({ ...rest, url: absolute(localePath(lang, path)), alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllArticles();
  const now = new Date();

  const pages: Page[] = [
    { path: "/", lastModified: now, changeFrequency: "always", priority: 1.0 },
    { path: "/about", lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...(hasContactDetails()
      ? [{ path: "/contact", lastModified: now, changeFrequency: "monthly", priority: 0.5 } as Page]
      : []),
    ...categoriesData.map(
      (category): Page => ({
        path: `/category/${category.slug}`,
        lastModified: now,
        changeFrequency: "hourly",
        priority: 0.8,
      })
    ),
    ...articles.map(
      (article): Page => ({
        path: `/news/${article.slug}`,
        lastModified: new Date(article.updatedAt || article.publishedAt),
        changeFrequency: "daily",
        priority: article.featured ? 0.9 : 0.7,
      })
    ),
  ];

  return pages.flatMap(inEveryLanguage);
}
