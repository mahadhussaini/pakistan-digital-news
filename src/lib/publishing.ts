import type { NewsArticle } from "@/types/news";

/**
 * Drafts and scheduled publishing. Used by the server and the admin panel.
 *
 * An article is one of:
 * - draft:     status "draft". Never shown on the site.
 * - scheduled: published, but publishedAt is still in the future. Appears on
 *              its own once that time has passed (no background job needed:
 *              the site checks the time when it reads articles).
 * - published: published and publishedAt has passed. Articles saved before
 *              drafts existed have no status and count as published.
 */
export type PublishState = "draft" | "scheduled" | "published";

type Publishable = Pick<NewsArticle, "status" | "publishedAt">;

export function publishState(article: Publishable, now = Date.now()): PublishState {
  if (article.status === "draft") return "draft";
  return new Date(article.publishedAt).getTime() > now ? "scheduled" : "published";
}

/** Whether readers can see the article now. */
export function isPublic(article: Publishable, now = Date.now()): boolean {
  return publishState(article, now) === "published";
}

// ---------------------------------------------------------------------------
// Pakistan time for the schedule field. Pakistan is UTC+5 all year (no
// daylight saving), so the conversion does not depend on the editor's browser.

const PAKISTAN_OFFSET_MS = 5 * 60 * 60 * 1000;

/** An ISO time as the value of an <input type="datetime-local"> in Pakistan time, e.g. "2026-12-25T09:30". */
export function toPakistanInput(iso: string): string {
  const time = new Date(iso).getTime();
  if (isNaN(time)) return "";
  return new Date(time + PAKISTAN_OFFSET_MS).toISOString().slice(0, 16);
}

/** The value of a datetime-local input, read as Pakistan time, as an ISO time. Null if it is not a valid time. */
export function fromPakistanInput(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const time = new Date(`${value}:00+05:00`).getTime();
  return isNaN(time) ? null : new Date(time).toISOString();
}
