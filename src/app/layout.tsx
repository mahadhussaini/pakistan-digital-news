import type { Metadata } from "next";
import { Inter, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { LanguageProvider } from "@/context/LanguageContext";
import { getLanguage } from "@/lib/language";
import { dirFor } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const urdu = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu",
  display: "swap",
});

// The browser tab title and link previews use the site name in the reader's chosen language.
export function generateMetadata(): Metadata {
  const isUrdu = getLanguage() === "ur";
  const name = isUrdu ? siteConfig.nameUrdu : siteConfig.name;

  return {
    metadataBase: new URL(siteConfig.url),
    applicationName: siteConfig.name,
    title: {
      default: isUrdu ? `${siteConfig.nameUrdu} | ${siteConfig.name}` : siteConfig.name,
      template: `%s | ${name}`,
    },
    description: isUrdu ? siteConfig.descriptionUrdu : siteConfig.description,
    openGraph: {
      type: "website",
      locale: isUrdu ? "ur_PK" : "en_PK",
      alternateLocale: isUrdu ? "en_PK" : "ur_PK",
      url: siteConfig.url,
      siteName: name,
    },
    twitter: { card: "summary" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = getLanguage();

  return (
    <html lang={lang} dir={dirFor(lang)} className={`${inter.variable} ${urdu.variable}`}>
      <body className="flex min-h-screen flex-col">
        <LanguageProvider initialLanguage={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
