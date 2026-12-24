export type NewsCategory =
  | "Pakistan"
  | "World"
  | "Politics"
  | "Business"
  | "Sports"
  | "Entertainment"
  | "Technology"
  | "Opinion"
  | "HistoryBlogs";

export type Language = "en" | "ur";

/**
 * A block of article body content.
 *
 * Blocks written by the admin editor carry `lang` and hold their text in
 * `text` / `attribution` / `caption` for that language only. Older blocks
 * without `lang` hold both languages side by side (`text` + `textUrdu`).
 */
export type ArticleBlock =
  | { type: "paragraph"; text: string; textUrdu?: string; lang?: Language }
  | { type: "heading"; text: string; textUrdu?: string; lang?: Language }
  | {
      type: "quote";
      text: string;
      attribution?: string;
      textUrdu?: string;
      attributionUrdu?: string;
      lang?: Language;
    }
  | { type: "image"; src: string; alt: string; caption?: string; captionUrdu?: string; lang?: Language };

export interface Author {
  id: string;
  name: string;
  nameUrdu: string;
  avatar: string;
  role: string;
  roleUrdu: string;
  bio?: string;
  bioUrdu?: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  titleUrdu: string;
  subtitle?: string;
  subtitleUrdu?: string;
  excerpt: string;
  excerptUrdu: string;
  content: ArticleBlock[];
  category: NewsCategory;
  categoryUrdu: string;
  categorySlug: string;
  /** HTTPS image link, or an empty string when the article has no image. */
  image: string;
  imageAlt: string;
  imageCaption?: string;
  imageCaptionUrdu?: string;
  author: Author;
  /**
   * "draft" articles are never shown on the site. Missing (articles saved
   * before drafts existed) means published. See src/lib/publishing.ts.
   */
  status?: "draft" | "published";
  /** When the article is (or will be) published. In the future = scheduled. */
  publishedAt: string;
  updatedAt?: string;
  featured?: boolean;
  breaking?: boolean;
  trending?: boolean;
  views?: number;
  readTime?: string;
  tags: string[];
  tagsUrdu: string[];
  videoUrl?: string;
  videoDuration?: string;
}

/** A YouTube video added through the admin panel. */
export interface VideoItem {
  id: string;
  /** The 11-character YouTube video ID; links and thumbnails are built from it. */
  youtubeId: string;
  title: string;
  titleUrdu: string;
  description: string;
  descriptionUrdu: string;
  publishedAt: string;
  updatedAt?: string;
}

export interface CategoryInfo {
  id: NewsCategory;
  slug: string;
  name: string;
  nameUrdu: string;
  description: string;
  descriptionUrdu: string;
  accentColor: string;
}

export interface NavigationItem {
  slug: string;
  label: string;
  labelUrdu: string;
  href: string;
  category?: NewsCategory;
}

export interface NewsletterSubscription {
  email: string;
  categoryPreference?: string;
}

export interface SearchFilterOptions {
  query?: string;
  category?: string;
  sortBy?: "latest" | "popular";
}
