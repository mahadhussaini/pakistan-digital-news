import type { ArticleBlock, Language } from "@/types/news";

/** A block resolved to a single language, ready to render or edit. */
export type RenderBlock =
  | { type: "paragraph" | "heading"; text: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "image"; src: string; alt: string; caption?: string };

/** Only HTTPS links can be shown; anything else would make the image component throw and break the page. */
export const isHttpsUrl = (src: string) => /^https:\/\/\S+$/i.test(src);

function resolve(block: ArticleBlock, lang: Language): RenderBlock | null {
  // Skip images with unusable links saved before links were checked.
  if (block.type === "image" && !isHttpsUrl(block.src)) return null;

  // Blocks from the editor belong to exactly one language.
  if (block.lang) {
    if (block.lang !== lang) return null;
    if (block.type === "image") return { type: "image", src: block.src, alt: block.alt, caption: block.caption };
    if (!block.text.trim()) return null;
    if (block.type === "quote") return { type: "quote", text: block.text, attribution: block.attribution };
    return { type: block.type, text: block.text };
  }

  // Older blocks hold both languages side by side.
  const ur = lang === "ur";
  if (block.type === "image") {
    return { type: "image", src: block.src, alt: block.alt, caption: ur ? block.captionUrdu : block.caption };
  }
  const text = ur ? block.textUrdu : block.text;
  if (!text || !text.trim()) return null;
  if (block.type === "quote") {
    return { type: "quote", text, attribution: ur ? block.attributionUrdu : block.attribution };
  }
  return { type: block.type, text };
}

function resolveAll(blocks: ArticleBlock[], lang: Language): RenderBlock[] {
  return blocks.map((b) => resolve(b, lang)).filter((b): b is RenderBlock => b !== null);
}

const hasText = (blocks: RenderBlock[]) => blocks.some((b) => b.type !== "image");

/**
 * The body to show readers in `lang`. If the article has no text in that
 * language, the other language is shown instead of an empty page.
 */
export function bodyForLanguage(blocks: ArticleBlock[], lang: Language): RenderBlock[] {
  const own = resolveAll(blocks, lang);
  if (hasText(own)) return own;
  const other = resolveAll(blocks, lang === "ur" ? "en" : "ur");
  return hasText(other) ? other : own;
}

/** The body text for one language as plain text with light markup, for the editor. */
export function blocksToText(blocks: ArticleBlock[], lang: Language): string {
  return resolveAll(blocks, lang)
    .map((b) => {
      switch (b.type) {
        case "heading":
          return `## ${b.text}`;
        case "quote": {
          const lines = b.text.split("\n").map((l) => `> ${l}`);
          if (b.attribution) lines.push(`> — ${b.attribution}`);
          return lines.join("\n");
        }
        case "image":
          return `![${b.caption || ""}](${b.src})`;
        default:
          return b.text;
      }
    })
    .join("\n\n");
}

const IMAGE_RE = /^!\[(.*)\]\((\S+)\)$/;

/** Parses editor text back into blocks for one language. */
export function textToBlocks(text: string, lang: Language): ArticleBlock[] {
  const chunks = text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((c) => c.trim())
    .filter(Boolean);

  return chunks.map((chunk): ArticleBlock => {
    const image = chunk.match(IMAGE_RE);
    if (image) {
      const caption = image[1].trim();
      return { type: "image", src: image[2], alt: caption, caption: caption || undefined, lang };
    }

    if (chunk.startsWith("#")) {
      return { type: "heading", text: chunk.replace(/^#+\s*/, "").replace(/\n+/g, " "), lang };
    }

    const lines = chunk.split("\n");
    if (lines.every((l) => l.trimStart().startsWith(">"))) {
      const stripped = lines.map((l) => l.trimStart().replace(/^>\s?/, ""));
      let attribution: string | undefined;
      const last = stripped[stripped.length - 1];
      if (stripped.length > 1 && /^[—–-]\s*/.test(last)) {
        attribution = last.replace(/^[—–-]\s*/, "").trim() || undefined;
        stripped.pop();
      }
      return { type: "quote", text: stripped.join("\n").trim(), attribution, lang };
    }

    return { type: "paragraph", text: chunk, lang };
  });
}
