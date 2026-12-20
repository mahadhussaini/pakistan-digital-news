import fs from "fs/promises";
import path from "path";
import { NewsArticle, VideoItem } from "@/types/news";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const ARTICLES_FILE = path.join(DATA_DIR, "articles.json");
const VIDEOS_FILE = path.join(DATA_DIR, "videos.json");

/**
 * Reads a list saved by the admin panel.
 *
 * There is no sample or fallback content: if nothing has been added yet
 * (or the file does not exist), this returns an empty list. A file that
 * exists but cannot be read is an error, so a later save never silently
 * overwrites real content.
 */
async function readList<T>(file: string): Promise<T[]> {
  let data: string;
  try {
    data = await fs.readFile(file, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  if (!data.trim()) return [];
  const parsed = JSON.parse(data);
  if (!Array.isArray(parsed)) {
    throw new Error(`${file} must contain a JSON array`);
  }
  return parsed;
}

/** Saves a whole list. Throws if it cannot be written, so the admin sees an error instead of a false "saved". */
async function writeList<T>(file: string, items: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(file, JSON.stringify(items, null, 2), "utf-8");
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

/** Returns the articles added through the admin panel. */
export function getStoredArticles(): Promise<NewsArticle[]> {
  return readList<NewsArticle>(ARTICLES_FILE);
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
  await writeList(ARTICLES_FILE, articles);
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
  await writeList(ARTICLES_FILE, articles);
  return updatedArticle;
}

/** Deletes an article. Returns false if it does not exist. */
export async function deleteStoredArticle(id: string): Promise<boolean> {
  const articles = await getStoredArticles();
  const filtered = articles.filter((a) => a.id !== id);
  if (filtered.length === articles.length) return false;

  await writeList(ARTICLES_FILE, filtered);
  return true;
}

// ---------------------------------------------------------------------------
// Videos
// ---------------------------------------------------------------------------

export type VideoFields = Pick<VideoItem, "youtubeId" | "title" | "titleUrdu" | "description" | "descriptionUrdu">;

/** Returns the videos added through the admin panel. */
export function getStoredVideos(): Promise<VideoItem[]> {
  return readList<VideoItem>(VIDEOS_FILE);
}

/** Creates a new video and saves it. */
export async function createStoredVideo(fields: VideoFields): Promise<VideoItem> {
  const videos = await getStoredVideos();
  const now = Date.now();
  let id = `vid-${now}`;
  while (videos.some((v) => v.id === id)) id = `vid-${now}-${Math.random().toString(36).slice(2, 6)}`;

  const video: VideoItem = { ...fields, id, publishedAt: new Date(now).toISOString() };
  videos.unshift(video);
  await writeList(VIDEOS_FILE, videos);
  return video;
}

/** Updates an existing video and saves it. Returns null if it does not exist. */
export async function updateStoredVideo(id: string, fields: VideoFields): Promise<VideoItem | null> {
  const videos = await getStoredVideos();
  const index = videos.findIndex((v) => v.id === id);
  if (index === -1) return null;

  const updated: VideoItem = { ...videos[index], ...fields, id, updatedAt: new Date().toISOString() };
  videos[index] = updated;
  await writeList(VIDEOS_FILE, videos);
  return updated;
}

/** Deletes a video. Returns false if it does not exist. */
export async function deleteStoredVideo(id: string): Promise<boolean> {
  const videos = await getStoredVideos();
  const filtered = videos.filter((v) => v.id !== id);
  if (filtered.length === videos.length) return false;

  await writeList(VIDEOS_FILE, filtered);
  return true;
}
