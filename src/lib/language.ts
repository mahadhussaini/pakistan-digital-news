import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Language } from "@/types/news";
import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, LANGUAGE_HEADER, LANGUAGES, isLanguage, localePath } from "@/lib/i18n";

/**
 * The language of a public page, from the first part of its address
 * (/ur/... or /en/...). Any other value is a page that does not exist.
 */
export function pageLanguage(params: { lang: string }): Language {
  if (!isLanguage(params.lang)) notFound();
  return params.lang;
}

/**
 * The canonical address of a page and its version in each language, so search
 * engines index both and show readers the right one. `path` is the address
 * without a language, e.g. "/news/x". Urdu is the default for other languages.
 */
export function languageAlternates(lang: Language, path = "/"): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(LANGUAGES.map((l) => [l, localePath(l, path)])),
      "x-default": localePath(DEFAULT_LANGUAGE, path),
    },
  };
}

/**
 * The language for the site-wide "page not found" page, which cannot see the
 * address: the language of the /ur/ or /en/ address (passed on by the
 * middleware), else the reader's saved language.
 */
export function notFoundLanguage(): Language {
  const fromAddress = headers().get(LANGUAGE_HEADER);
  return isLanguage(fromAddress) ? fromAddress : getLanguage();
}

/**
 * The admin panel's language, from the cookie (server only). Urdu is the default.
 * Public pages take their language from the address instead: see pageLanguage.
 */
export function getLanguage(): Language {
  const value = cookies().get(LANGUAGE_COOKIE)?.value;
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}
