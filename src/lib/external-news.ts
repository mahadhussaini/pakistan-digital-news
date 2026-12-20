// Server only: fetches outside sites and reads FREENEWSAPI_KEY.
import { XMLParser } from "fast-xml-parser";
import { unstable_cache } from "next/cache";
import {
  EXTERNAL_NEWS_MAX_AGE_DAYS,
  EXTERNAL_NEWS_PER_SOURCE,
  EXTERNAL_NEWS_REFRESH_SECONDS,
  freeNewsApi,
  rssSources,
  type RssSource,
} from "@/config/sources";
import type { Language } from "@/types/news";

/** A story from an outside source. We show a summary and link to the original. */
export interface ExternalNewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  image?: string;
  source: string;
  sourceUrdu?: string;
  language: Language;
  publishedAt: string;
}

const SUMMARY_LENGTH = 220;
const REQUEST_TIMEOUT_MS = 10_000;
const USER_AGENT = "Mozilla/5.0 (compatible; ShahidGhazaliTV-news-reader/1.0)";

// ---------------------------------------------------------------------------
// Text helpers

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…",
  mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Plain text from a feed field that may contain HTML. */
function toPlainText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

/** A short excerpt, cut at a word boundary. Never the full article. */
function excerpt(text: string, max = SUMMARY_LENGTH): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s.,،۔:;-]+$/, "")}…`;
}

function httpUrl(value: unknown, httpsOnly = false): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = decodeEntities(value.trim());
  return (httpsOnly ? /^https:\/\/\S+$/i : /^https?:\/\/\S+$/i).test(v) ? v : undefined;
}

function isFresh(date: Date): boolean {
  const age = Date.now() - date.getTime();
  return age < EXTERNAL_NEWS_MAX_AGE_DAYS * 86_400_000 && age > -86_400_000;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store", // the combined result is cached below
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { "User-Agent": USER_AGENT, ...init.headers },
  });
  if (!res.ok) throw new Error(`${url} responded ${res.status}`);
  return res;
}

// ---------------------------------------------------------------------------
// RSS / Atom

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  trimValues: true,
  processEntities: true,
  htmlEntities: true,
  // Keep CDATA blocks apart so text from separate blocks is not run together.
  cdataPropName: "__cdata",
});

type XmlNode = string | number | { [key: string]: unknown } | XmlNode[] | undefined;

/** The text content of a parsed XML node. */
function nodeText(node: unknown): string {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join(" ");
  if (typeof node === "object") {
    const n = node as Record<string, unknown>;
    return [nodeText(n["#text"]), nodeText(n.__cdata)].filter(Boolean).join(" ");
  }
  return "";
}

const asArray = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** Safely reads a nested property from parsed XML or JSON, e.g. at(doc, "rss", "channel"). */
function at(value: unknown, ...path: string[]): unknown {
  let current = value;
  for (const key of path) {
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function rssImage(item: Record<string, unknown>, html: string): string | undefined {
  for (const key of ["media:content", "media:thumbnail", "enclosure"]) {
    for (const node of asArray(item[key] as XmlNode)) {
      if (node && typeof node === "object" && !Array.isArray(node)) {
        const n = node as Record<string, unknown>;
        const type = typeof n["@_type"] === "string" ? (n["@_type"] as string) : "";
        if (type && !type.startsWith("image")) continue;
        const url = httpUrl(n["@_url"], true);
        if (url) return url;
      }
    }
  }
  const img = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return img ? httpUrl(img[1], true) : undefined;
}

function rssLink(item: Record<string, unknown>): string | undefined {
  for (const link of asArray(item.link as XmlNode)) {
    if (link && typeof link === "object" && !Array.isArray(link)) {
      const href = httpUrl((link as Record<string, unknown>)["@_href"]);
      if (href) return href;
    }
    const text = httpUrl(nodeText(link));
    if (text) return text;
  }
  const guid = nodeText(item.guid);
  return httpUrl(guid);
}

async function fetchRss(source: RssSource): Promise<ExternalNewsItem[]> {
  const xml = await (await fetchWithTimeout(source.url)).text();
  const doc: unknown = parser.parse(xml);
  const items = asArray(
    (at(doc, "rss", "channel", "item") ?? at(doc, "feed", "entry") ?? at(doc, "rdf:RDF", "item")) as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | undefined
  );

  const results: ExternalNewsItem[] = [];
  for (const item of items) {
    const title = toPlainText(nodeText(item.title));
    const url = rssLink(item);
    const date = new Date(nodeText(item.pubDate ?? item["dc:date"] ?? item.published ?? item.updated));
    if (!title || !url || isNaN(date.getTime()) || !isFresh(date)) continue;

    const html = nodeText(item.description ?? item.summary);
    results.push({
      id: `${source.id}:${url}`,
      title,
      summary: excerpt(toPlainText(html)),
      url,
      image: rssImage(item, html),
      source: source.name,
      sourceUrdu: source.nameUrdu,
      language: source.language,
      publishedAt: date.toISOString(),
    });
    if (results.length >= EXTERNAL_NEWS_PER_SOURCE) break;
  }
  return results;
}

// ---------------------------------------------------------------------------
// FreeNewsApi.io

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Keeps us under the provider's limit of 2 requests per second. */
function rateLimited() {
  let last = 0;
  return async (url: string, apiKey: string) => {
    const wait = last + 600 - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    return (await fetchWithTimeout(url, { headers: { "x-api-key": apiKey, Accept: "application/json" } })).json();
  };
}

/** The list of stories, whichever key the response puts it under. */
function listFrom(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  for (const key of ["data", "articles", "results", "news"]) {
    const list = at(json, key);
    if (Array.isArray(list)) return list;
  }
  return [];
}

const str = (value: unknown) => (typeof value === "string" ? value : undefined);

async function fetchFreeNewsApi(apiKey: string): Promise<ExternalNewsItem[]> {
  const get = rateLimited();
  const results: ExternalNewsItem[] = [];

  for (const query of freeNewsApi.queries) {
    try {
      const params = new URLSearchParams({ language: query.language, country: query.country });
      const list = listFrom(await get(`${freeNewsApi.baseUrl}/news?${params}`, apiKey));

      for (const entry of list.slice(0, freeNewsApi.detailsPerQuery)) {
        const uuid = str(at(entry, "uuid"));
        if (!uuid) continue;
        try {
          const json = await get(`${freeNewsApi.baseUrl}/details?uuid=${encodeURIComponent(uuid)}`, apiKey);
          const d = at(json, "data") ?? json;
          const title = toPlainText(str(at(d, "title")) ?? str(at(entry, "title")) ?? "");
          const url = httpUrl(at(d, "original_url"));
          const date = new Date(str(at(d, "published_at")) ?? str(at(entry, "published_at")) ?? "");
          // Without a link to the original we cannot show the story.
          if (!title || !url || isNaN(date.getTime()) || !isFresh(date)) continue;

          results.push({
            id: `freenewsapi:${uuid}`,
            title,
            summary: excerpt(toPlainText(str(at(d, "body")) ?? "")),
            url,
            image: httpUrl(at(d, "thumbnail"), true),
            source: str(at(d, "publisher")) ?? str(at(entry, "publisher")) ?? "FreeNewsApi",
            language: query.language,
            publishedAt: date.toISOString(),
          });
        } catch (error) {
          console.warn(`[external-news] FreeNewsApi details ${uuid}:`, (error as Error).message);
        }
      }
    } catch (error) {
      console.warn(`[external-news] FreeNewsApi ${query.language}/${query.country}:`, (error as Error).message);
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// Combined, cached

// Built with the constructor because the project's TypeScript target does not accept the `u` flag in literals.
const NON_WORD = new RegExp("[^\\p{L}\\p{N}]+", "gu");
const normalizeTitle = (t: string) => t.toLowerCase().replace(NON_WORD, " ").trim();

async function loadExternalNews(): Promise<ExternalNewsItem[]> {
  const apiKey = process.env.FREENEWSAPI_KEY?.trim();

  const settled = await Promise.allSettled([
    ...rssSources.map((source) =>
      fetchRss(source).catch((error) => {
        console.warn(`[external-news] ${source.name}:`, (error as Error).message);
        return [];
      })
    ),
    apiKey ? fetchFreeNewsApi(apiKey) : Promise.resolve([]),
  ]);

  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  return settled
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((item) => {
      const title = normalizeTitle(item.title);
      if (seenUrls.has(item.url) || seenTitles.has(title)) return false;
      seenUrls.add(item.url);
      seenTitles.add(title);
      return true;
    });
}

/**
 * All current outside stories, newest first. Fetched at most once per
 * refresh interval; visitors in between get the stored copy.
 */
export const getExternalNews = unstable_cache(loadExternalNews, ["external-news-v2"], {
  revalidate: EXTERNAL_NEWS_REFRESH_SECONDS,
  tags: ["external-news"],
});

export async function getExternalNewsFor(lang: Language, limit?: number): Promise<ExternalNewsItem[]> {
  const items = (await getExternalNews()).filter((item) => item.language === lang);
  return limit ? items.slice(0, limit) : items;
}
