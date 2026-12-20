import { cookies } from "next/headers";
import type { Language } from "@/types/news";
import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, isLanguage } from "@/lib/i18n";

/** Reads the visitor's language from the cookie (server only). Urdu is the default. */
export function getLanguage(): Language {
  const value = cookies().get(LANGUAGE_COOKIE)?.value;
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}
