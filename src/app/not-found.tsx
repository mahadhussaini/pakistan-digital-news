import "./globals.css";
import { fontVariables } from "./fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LanguageProvider } from "@/context/LanguageContext";
import { dirFor } from "@/lib/i18n";
import { notFoundLanguage } from "@/lib/language";
import NotFoundContent from "./[lang]/not-found";

/**
 * "Page not found" for every address that matches no page, such as /en/nope.
 * It is rendered on the server, with the right status code, in the address's language.
 *
 * It sits outside the real root layouts, so it renders the whole page itself.
 * (A missing article or category calls notFound() inside its page instead; that
 * shows src/app/[lang]/not-found.tsx inside the site layout.)
 */
export default function GlobalNotFound() {
  const lang = notFoundLanguage();

  return (
    <html lang={lang} dir={dirFor(lang)} className={fontVariables}>
      <body className="flex min-h-screen flex-col">
        <LanguageProvider language={lang}>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col py-8">
            <NotFoundContent />
          </main>
          <SiteFooter lang={lang} />
        </LanguageProvider>
      </body>
    </html>
  );
}
