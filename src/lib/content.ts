import { getStoredArticles, getStoredVideos } from "@/lib/storage";
import { categoriesData } from "@/config/site";
import { NewsArticle, CategoryInfo, VideoItem } from "@/types/news";

/**
 * Read-only content layer for the public site.
 * Reads the same stored articles that the admin panel edits.
 */

const byNewest = (a: { publishedAt: string }, b: { publishedAt: string }) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

export async function getAllArticles(): Promise<NewsArticle[]> {
  return [...(await getStoredArticles())].sort(byNewest);
}

export async function getArticleBySlug(slug: string): Promise<NewsArticle | null> {
  const articles = await getStoredArticles();
  return articles.find((a) => a.slug.toLowerCase() === slug.toLowerCase()) || null;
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
  return [...(await getStoredVideos())].sort(byNewest);
}

export async function getVideoById(id: string): Promise<VideoItem | null> {
  return (await getStoredVideos()).find((v) => v.id === id) || null;
}

export function getCategoryBySlug(slug: string): CategoryInfo | null {
  return categoriesData.find((c) => c.slug.toLowerCase() === slug.toLowerCase()) || null;
}
