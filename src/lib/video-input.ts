import type { VideoFields } from "@/lib/storage";
import { parseYouTubeId } from "@/lib/youtube";

/** What the admin video form sends for both create and update. */
export interface VideoFormInput {
  url: string;
  titleUrdu: string;
  title: string;
  descriptionUrdu: string;
  description: string;
}

export type VideoParseResult = { ok: true; fields: VideoFields } | { ok: false; message: string };

const MAX_TITLE = 300;
const MAX_DESCRIPTION = 5000;

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Validates admin form input and turns it into stored video fields. */
export function parseVideoInput(raw: unknown): VideoParseResult {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const youtubeId = parseYouTubeId(str(body.url));
  if (!youtubeId) {
    return { ok: false, message: "Enter a valid YouTube video link / یوٹیوب ویڈیو کا درست لنک درج کریں" };
  }

  const titleUrdu = str(body.titleUrdu);
  const title = str(body.title);
  if (!titleUrdu && !title) {
    return { ok: false, message: "Title is required / عنوان لازمی ہے" };
  }
  if (titleUrdu.length > MAX_TITLE || title.length > MAX_TITLE) {
    return { ok: false, message: "Title is too long / عنوان بہت لمبا ہے" };
  }

  const descriptionUrdu = str(body.descriptionUrdu);
  const description = str(body.description);
  if (descriptionUrdu.length > MAX_DESCRIPTION || description.length > MAX_DESCRIPTION) {
    return { ok: false, message: "Description is too long / تفصیل بہت لمبی ہے" };
  }

  return {
    ok: true,
    fields: {
      youtubeId,
      titleUrdu: titleUrdu || title,
      title: title || titleUrdu,
      descriptionUrdu,
      description,
    },
  };
}
