import { categoriesData } from "@/config/site";
import { isHttpsUrl, textToBlocks } from "@/lib/article-body";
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
  | { ok: true; fields: ParsedFields; authorName: string; authorNameUrdu: string }
  | { ok: false; message: string };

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

  const excerptUrdu = str(body.excerptUrdu);
  const excerpt = str(body.excerpt);
  const authorNameUrdu = str(body.authorNameUrdu);
  const authorName = str(body.authorName);

  return {
    ok: true,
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
