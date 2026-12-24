import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { siteConfig } from "@/config/site";
import { LanguageProvider } from "@/context/LanguageContext";
import { dirFor, localePath } from "@/lib/i18n";
import { pageLanguage } from "@/lib/language";

interface SiteLayoutProps {
  children: React.ReactNode;
  params: { lang: string };
}

// The browser tab title and link previews use the site name in the page's language.
export function generateMetadata({ params }: SiteLayoutProps): Metadata {
  const lang = pageLanguage(params);
  const isUrdu = lang === "ur";
  const name = isUrdu ? siteConfig.nameUrdu : siteConfig.name;

  return {
    metadataBase: new URL(siteConfig.url),
    applicationName: siteConfig.name,
    title: {
      default: isUrdu ? `${siteConfig.nameUrdu} | ${siteConfig.name}` : siteConfig.name,
      template: `%s | ${name}`,
    },
    description: isUrdu ? siteConfig.descriptionUrdu : siteConfig.description,
    // Each page sets its own `alternates` (canonical and hreflang links) for its own address.
    openGraph: {
      type: "website",
      locale: isUrdu ? "ur_PK" : "en_PK",
      alternateLocale: isUrdu ? "en_PK" : "ur_PK",
      url: localePath(lang),
      siteName: name,
    },
    twitter: { card: "summary" },
  };
}

/** Root layout of the public site. Its language comes from the address: /ur/... or /en/.... */
export default function SiteLayout({ children, params }: SiteLayoutProps) {
  const lang = pageLanguage(params);

  return (
    <html lang={lang} dir={dirFor(lang)} className={fontVariables}>
      <body className="flex min-h-screen flex-col">
        <LanguageProvider language={lang}>
          <SiteHeader />
          <main id="main" className="flex-1 py-6 sm:py-8">{children}</main>
          <SiteFooter lang={lang} />
        </LanguageProvider>
      </body>
    </html>
  );
}
