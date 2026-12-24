import { revalidateTag, unstable_cache, unstable_noStore as noStore } from "next/cache";
import { isPublic } from "@/lib/publishing";
import { getStoredArticles, getStoredVideos } from "@/lib/storage";
import { categoriesData } from "@/config/site";
import { NewsArticle, CategoryInfo, VideoItem } from "@/types/news";

/**
 * Read-only content layer for the public site.
 *
 * Reads are cached (Next.js data cache), so pages do not read the whole list
 * from storage on every visit. Saving in the admin panel clears the cache
 * straight away (see contentChanged); otherwise a cached copy is kept for at
 * most CONTENT_CACHE_SECONDS, in case the data is changed outside the app.
 *
 * The admin panel and the save functions in storage.ts read storage directly
 * instead: a save must start from the current data, never from a cached copy.
 */

const CONTENT_CACHE_SECONDS = 60 * 60;

const TAGS = { articles: "content:articles", videos: "content:videos" } as const;

// Bump the version in the key if the stored shape of articles or videos changes,
// so copies cached by an older deployment are not used.
const readArticles = unstable_cache(getStoredArticles, ["stored-articles-v1"], {
  tags: [TAGS.articles],
  revalidate: CONTENT_CACHE_SECONDS,
});

const readVideos = unstable_cache(getStoredVideos, ["stored-videos-v1"], {
  tags: [TAGS.videos],
  revalidate: CONTENT_CACHE_SECONDS,
});

/** Call after saving articles or videos, so the site shows the change on the next visit. */
export function contentChanged(kind: keyof typeof TAGS): void {
  revalidateTag(TAGS[kind]);
}

/** Sorts newest first (a new array). */
export function newestFirst<T extends { publishedAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/**
 * Articles readers can see now: no drafts, and no scheduled articles whose time
 * has not come. Newest first.
 *
 * Which articles are live depends on the current time, so pages that use this
 * must not be cached whole: noStore() makes them render on each visit (the
 * article data itself still comes from the cache above). Otherwise a page
 * cached before a scheduled time would keep hiding the article.
 */
export async function getAllArticles(): Promise<NewsArticle[]> {
  noStore();
  const now = Date.now();
  return newestFirst((await readArticles()).filter((a) => isPublic(a, now)));
}

const sameSlug = (slug: string) => (a: NewsArticle) => a.slug.toLowerCase() === slug.toLowerCase();

/** A live article by its slug. */
export async function getArticleBySlug(slug: string): Promise<NewsArticle | null> {
  return (await getAllArticles()).find(sameSlug(slug)) || null;
}

/**
 * Any article by its slug, including drafts and scheduled ones, for the admin
 * preview. Callers must check that the visitor is a signed-in admin.
 */
export async function getArticleForPreview(slug: string): Promise<NewsArticle | null> {
  noStore();
  return (await readArticles()).find(sameSlug(slug)) || null;
}

export async function getLatestArticles(limit = 8): Promise<NewsArticle[]> {
  return (await getAllArticles()).slice(0, limit);
}

export async function getArticlesByCategory(categorySlug: string): Promise<NewsArticle[]> {
  const normalized = categorySlug.toLowerCase();
  return (await getAllArticles()).filter((a) => a.categorySlug.toLowerCase() === normalized);
}

export async function getRelatedArticles(article: NewsArticle, limit = 3): Promise<NewsArticle[]> {
  return (await getArticlesByCategory(article.categorySlug))
    .filter((a) => a.id !== article.id)
    .slice(0, limit);
}

export async function getAllVideos(): Promise<VideoItem[]> {
  return newestFirst(await readVideos());
}

export async function getVideoById(id: string): Promise<VideoItem | null> {
  return (await readVideos()).find((v) => v.id === id) || null;
}

export function getCategoryBySlug(slug: string): CategoryInfo | null {
  return categoriesData.find((c) => c.slug.toLowerCase() === slug.toLowerCase()) || null;
}
