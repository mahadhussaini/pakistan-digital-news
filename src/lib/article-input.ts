import { categoriesData } from "@/config/site";
import { isHttpsUrl, textToBlocks } from "@/lib/article-body";
import { fromPakistanInput, isPublic } from "@/lib/publishing";
import type { NewsArticle } from "@/types/news";

/** What the admin form sends for both create and update. */
export interface ArticleFormInput {
  titleUrdu: string;
  title: string;
  excerptUrdu: string;
  excerpt: string;
  bodyUrdu: string;
  bodyEnglish: string;
  category: string;
  image: string;
  authorNameUrdu: string;
  authorName: string;
  /** "now" publishes (or keeps an already published article as it is). */
  publishMode: PublishMode;
  /** For "schedule": the publish time in Pakistan time, as a datetime-local value ("2026-12-25T09:30"). */
  publishAt: string;
}

export type PublishMode = "now" | "schedule" | "draft";

/** The admin's publishing choice, checked. `at` is an ISO time, only for "schedule". */
export type PublishChoice = { mode: "now" } | { mode: "draft" } | { mode: "schedule"; at: string };

/**
 * The stored status and publish time for a publishing choice.
 * `existing` is the article before this save (when editing).
 */
export function resolvePublishing(
  choice: PublishChoice,
  existing: Pick<NewsArticle, "status" | "publishedAt"> | undefined,
  now = Date.now()
): Pick<NewsArticle, "status" | "publishedAt"> {
  const nowIso = new Date(now).toISOString();
  switch (choice.mode) {
    case "draft":
      // The time is replaced when the draft is published.
      return { status: "draft", publishedAt: existing?.publishedAt ?? nowIso };
    case "schedule":
      return { status: "published", publishedAt: choice.at };
    case "now":
      // Editing an article that is already live keeps its original date (and its place in the list).
      return existing && isPublic(existing, now)
        ? { status: "published", publishedAt: existing.publishedAt }
        : { status: "published", publishedAt: nowIso };
  }
}

type ParsedFields = Pick<
  NewsArticle,
  | "title"
  | "titleUrdu"
  | "excerpt"
  | "excerptUrdu"
  | "category"
  | "categoryUrdu"
  | "categorySlug"
  | "image"
  | "imageAlt"
  | "content"
>;

export type ParseResult =
  | { ok: true; fields: ParsedFields; authorName: string; authorNameUrdu: string; publish: PublishChoice }
  | { ok: false; message: string };

function parsePublishChoice(body: Record<string, unknown>, now = Date.now()): PublishChoice | string {
  const mode = body.publishMode ?? "now"; // older forms did not send it: publish
  if (mode === "now" || mode === "draft") return { mode };
  if (mode !== "schedule") return "Invalid publishing option / اشاعت کا انتخاب درست نہیں";

  const at = fromPakistanInput(str(body.publishAt));
  if (!at) return "Choose a valid publish date and time / اشاعت کی درست تاریخ اور وقت منتخب کریں";
  if (new Date(at).getTime() <= now) {
    return "The publish time must be in the future / اشاعت کا وقت مستقبل میں ہونا چاہیے";
  }
  return { mode: "schedule", at };
}

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Validates admin form input and turns it into stored article fields. */
export function parseArticleInput(raw: unknown): ParseResult {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const titleUrdu = str(body.titleUrdu);
  const title = str(body.title);
  if (!titleUrdu && !title) {
    return { ok: false, message: "Title is required / عنوان لازمی ہے" };
  }

  const category = categoriesData.find((c) => c.id === str(body.category));
  if (!category) {
    return { ok: false, message: "Invalid category / زمرہ درست نہیں" };
  }

  // The image is optional; there is no placeholder when it is left empty.
  const image = str(body.image);
  if (image && !isHttpsUrl(image)) {
    return { ok: false, message: "Image link must start with https:// / تصویر کا لنک https:// سے شروع ہونا چاہیے" };
  }

  const content = [...textToBlocks(str(body.bodyUrdu), "ur"), ...textToBlocks(str(body.bodyEnglish), "en")];
  const badImage = content.find((block) => block.type === "image" && !isHttpsUrl(block.src));
  if (badImage && badImage.type === "image") {
    return {
      ok: false,
      message: `Image links in the article text must start with https:// (${badImage.src}) / خبر کے متن میں تصویر کا لنک https:// سے شروع ہونا چاہیے`,
    };
  }

  const publish = parsePublishChoice(body);
  if (typeof publish === "string") return { ok: false, message: publish };

  const excerptUrdu = str(body.excerptUrdu);
  const excerpt = str(body.excerpt);
  const authorNameUrdu = str(body.authorNameUrdu);
  const authorName = str(body.authorName);

  return {
    ok: true,
    publish,
    authorName: authorName || authorNameUrdu || "Staff Reporter",
    authorNameUrdu: authorNameUrdu || authorName || "نمائندہ",
    fields: {
      titleUrdu: titleUrdu || title,
      title: title || titleUrdu,
      excerptUrdu: excerptUrdu || excerpt,
      excerpt: excerpt || excerptUrdu,
      category: category.id,
      categoryUrdu: category.nameUrdu,
      categorySlug: category.slug,
      image,
      imageAlt: title || titleUrdu,
      content,
    },
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 80)
    .replace(/-$/, "");
}
