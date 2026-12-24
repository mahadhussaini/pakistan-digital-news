import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, LANGUAGE_HEADER, isLanguage, localePath, splitLocalePath } from "@/lib/i18n";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

/**
 * Public pages live under /ur/... and /en/....
 *
 * - An address without a language (an old link such as /news/x, or just /)
 *   is sent to the same page in the reader's last language, or Urdu.
 * - Visiting a page in a language remembers that language for next time
 *   (the admin panel uses the same setting).
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const saved = request.cookies.get(LANGUAGE_COOKIE)?.value;
  const { lang } = splitLocalePath(pathname);

  if (lang) {
    // Tells src/app/not-found.tsx the address's language (it cannot read the address itself).
    const headers = new Headers(request.headers);
    headers.set(LANGUAGE_HEADER, lang);
    const response = NextResponse.next({ request: { headers } });
    if (saved !== lang) {
      response.cookies.set(LANGUAGE_COOKIE, lang, { path: "/", maxAge: ONE_YEAR_SECONDS, sameSite: "lax" });
    }
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = localePath(isLanguage(saved) ? saved : DEFAULT_LANGUAGE, pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except the admin panel, API routes, Next.js files and files with an extension
  // (icon.svg, robots.txt, sitemap.xml, images in public/).
  matcher: ["/((?!api/|api$|admin/|admin$|_next/|.*\\..*).*)"],
};
