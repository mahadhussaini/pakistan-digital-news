import fs from "fs/promises";
import path from "path";
import { Redis } from "@upstash/redis";
import { NewsArticle, VideoItem } from "@/types/news";

/**
 * Where articles and videos are kept.
 *
 * - Upstash Redis, when its connection settings are present. This is what
 *   the live site on Vercel uses: Vercel does not let apps write files.
 *   Adding Upstash from the Vercel Marketplace sets KV_REST_API_URL and
 *   KV_REST_API_TOKEN; UPSTASH_REDIS_REST_URL / _TOKEN work too.
 * - Otherwise, JSON files in src/data/ (local development).
 *
 * Each list is stored whole, as one JSON array.
 */
type ListName = "articles" | "videos";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const REDIS_KEY_PREFIX = "sgtv:";

let redisClient: Redis | null | undefined;

/** The Upstash Redis connection, or null when none is configured (local development). */
export function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  redisClient = url && token ? new Redis({ url, token, cache: "no-store" }) : null;
  return redisClient;
}

/**
 * Reads a list saved by the admin panel.
 *
 * There is no sample or fallback content: if nothing has been added yet,
 * this returns an empty list. Stored data that cannot be read is an error,
 * so a later save never silently overwrites real content.
 */
async function readList<T>(name: ListName): Promise<T[]> {
  const redis = getRedis();
  let parsed: unknown;

  if (redis) {
    parsed = await redis.get(REDIS_KEY_PREFIX + name);
    if (parsed === null) return [];
  } else {
    const file = path.join(DATA_DIR, `${name}.json`);
    let data: string;
    try {
      data = await fs.readFile(file, "utf-8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
    if (!data.trim()) return [];
    parsed = JSON.parse(data);
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`Stored ${name} must be a JSON array`);
  }
  return parsed as T[];
}

/** Saves a whole list. Throws if it cannot be saved, so the admin sees an error instead of a false "saved". */
async function writeList<T>(name: ListName, items: T[]): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.set(REDIS_KEY_PREFIX + name, items);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "Cannot save: Vercel does not allow writing files. Add Upstash Redis to the project (Vercel → Storage) and redeploy."
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, `${name}.json`), JSON.stringify(items, null, 2), "utf-8");
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

/** Returns the articles added through the admin panel. */
export function getStoredArticles(): Promise<NewsArticle[]> {
  return readList<NewsArticle>("articles");
}

/** Creates a new article and saves it. */
export async function createStoredArticle(articleData: Omit<NewsArticle, "id"> & { id?: string }): Promise<NewsArticle> {
  const articles = await getStoredArticles();

  const id = articleData.id || `art-${Date.now()}`;

  // Ensure slug is unique
  let slug = articleData.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
  if (!slug) slug = `article-${Date.now()}`;

  const existingSlug = articles.find((a) => a.slug === slug);
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const newArticle: NewsArticle = {
    ...articleData,
    id,
    slug,
    publishedAt: articleData.publishedAt || new Date().toISOString(),
    views: articleData.views ?? 0,
  };

  articles.unshift(newArticle);
  await writeList("articles", articles);
  return newArticle;
}

/** Updates an existing article and saves it. Returns null if it does not exist. */
export async function updateStoredArticle(id: string, updates: Partial<NewsArticle>): Promise<NewsArticle | null> {
  const articles = await getStoredArticles();
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) return null;

  const updatedArticle: NewsArticle = {
    ...articles[index],
    ...updates,
    id, // protect id
    updatedAt: new Date().toISOString(),
  };

  articles[index] = updatedArticle;
  await writeList("articles", articles);
  return updatedArticle;
}

/** Deletes an article. Returns false if it does not exist. */
export async function deleteStoredArticle(id: string): Promise<boolean> {
  const articles = await getStoredArticles();
  const filtered = articles.filter((a) => a.id !== id);
  if (filtered.length === articles.length) return false;

  await writeList("articles", filtered);
  return true;
}

// ---------------------------------------------------------------------------
// Videos
// ---------------------------------------------------------------------------

export type VideoFields = Pick<VideoItem, "youtubeId" | "title" | "titleUrdu" | "description" | "descriptionUrdu">;

/** Returns the videos added through the admin panel. */
export function getStoredVideos(): Promise<VideoItem[]> {
  return readList<VideoItem>("videos");
}

/** Creates a new video and saves it. */
export async function createStoredVideo(fields: VideoFields): Promise<VideoItem> {
  const videos = await getStoredVideos();
  const now = Date.now();
  let id = `vid-${now}`;
  while (videos.some((v) => v.id === id)) id = `vid-${now}-${Math.random().toString(36).slice(2, 6)}`;

  const video: VideoItem = { ...fields, id, publishedAt: new Date(now).toISOString() };
  videos.unshift(video);
  await writeList("videos", videos);
  return video;
}

/** Updates an existing video and saves it. Returns null if it does not exist. */
export async function updateStoredVideo(id: string, fields: VideoFields): Promise<VideoItem | null> {
  const videos = await getStoredVideos();
  const index = videos.findIndex((v) => v.id === id);
  if (index === -1) return null;

  const updated: VideoItem = { ...videos[index], ...fields, id, updatedAt: new Date().toISOString() };
  videos[index] = updated;
  await writeList("videos", videos);
  return updated;
}

/** Deletes a video. Returns false if it does not exist. */
export async function deleteStoredVideo(id: string): Promise<boolean> {
  const videos = await getStoredVideos();
  const filtered = videos.filter((v) => v.id !== id);
  if (filtered.length === videos.length) return false;

  await writeList("videos", filtered);
  return true;
}
