import type { Language } from "@/types/news";

/**
 * Outside news sources shown in the "From other sources" section.
 *
 * Only the headline, a short summary, the image and a link back to the
 * original story are shown – never the full article. Check each
 * publisher's terms before going live, and remove any feed you are not
 * allowed to use.
 */

export interface RssSource {
  id: string;
  name: string;
  nameUrdu: string;
  url: string;
  language: Language;
}

// Every feed below was checked and working on 20 December 2026.
export const rssSources: RssSource[] = [
  // Urdu
  { id: "bbc-urdu", name: "BBC Urdu", nameUrdu: "بی بی سی اردو", url: "https://feeds.bbci.co.uk/urdu/rss.xml", language: "ur" },
  { id: "independent-urdu", name: "Independent Urdu", nameUrdu: "انڈپینڈنٹ اردو", url: "https://www.independenturdu.com/rss.xml", language: "ur" },
  { id: "express-urdu", name: "Express", nameUrdu: "ایکسپریس", url: "https://www.express.pk/feed/", language: "ur" },
  { id: "jang", name: "Jang", nameUrdu: "جنگ", url: "https://jang.com.pk/rss/1/1", language: "ur" },
  { id: "aaj", name: "Aaj News", nameUrdu: "آج نیوز", url: "https://www.aaj.tv/feeds/latest-news", language: "ur" },

  // English
  { id: "dawn", name: "Dawn", nameUrdu: "ڈان", url: "https://www.dawn.com/feeds/home", language: "en" },
  { id: "tribune", name: "The Express Tribune", nameUrdu: "ایکسپریس ٹریبیون", url: "https://tribune.com.pk/feed/home", language: "en" },
  { id: "geo", name: "Geo News", nameUrdu: "جیو نیوز", url: "https://www.geo.tv/rss/1/1", language: "en" },
  { id: "the-news", name: "The News", nameUrdu: "دی نیوز", url: "https://www.thenews.com.pk/rss/1/1", language: "en" },
  { id: "business-recorder", name: "Business Recorder", nameUrdu: "بزنس ریکارڈر", url: "https://www.brecorder.com/feeds/latest-news", language: "en" },
];

/**
 * FreeNewsApi.io (https://freenewsapi.io): free, 5,000 requests a day,
 * at most 2 requests a second. Switched on when FREENEWSAPI_KEY is set
 * in .env.local. Its terms describe it as being for research, analysis
 * and development; confirm with the provider before using it on a live
 * public site.
 */
export const freeNewsApi = {
  baseUrl: "https://api.freenewsapi.io/v1",
  /** One list request per entry on every refresh. */
  queries: [
    { language: "ur" as Language, country: "pk" },
    { language: "en" as Language, country: "pk" },
  ],
  /** Each story needs one extra request for its link, image and text. */
  detailsPerQuery: 6,
};

/** How often outside news is refreshed, in seconds. */
export const EXTERNAL_NEWS_REFRESH_SECONDS = 15 * 60;

/** Stories older than this are not shown. */
export const EXTERNAL_NEWS_MAX_AGE_DAYS = 3;

/** Most stories kept from a single feed or query. */
export const EXTERNAL_NEWS_PER_SOURCE = 20;
