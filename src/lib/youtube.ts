/**
 * Helpers for YouTube videos. Only the 11-character video ID is stored;
 * every link and image address is built from it here.
 */

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Reads the video ID from any common YouTube link, or returns null.
 * Accepts watch, youtu.be, shorts, live and embed links, or a bare ID.
 */
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      id = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1] ?? null;
    }
  }

  return id && ID_PATTERN.test(id) ? id : null;
}

/** The player address. The privacy-enhanced domain sets no cookies until the visitor presses play. */
export const youTubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;

export const youTubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** A 480×360 still that YouTube provides for every video. */
export const youTubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
