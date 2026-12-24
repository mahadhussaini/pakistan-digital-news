import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { LoginForm } from "@/components/admin/LoginForm";
import { siteConfig } from "@/config/site";
import { LanguageProvider } from "@/context/LanguageContext";
import { getAdminConfig, getAdminSession } from "@/lib/auth";
import { dirFor, getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(siteConfig.url),
    title: getDictionary(getLanguage()).adminTitle,
    robots: { index: false, follow: false },
  };
}

/** Root layout of the admin panel. Its language comes from the cookie, not the address. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const lang = getLanguage();
  const signedIn = await getAdminSession();

  return (
    <html lang={lang} dir={dirFor(lang)} className={fontVariables}>
      <body className="flex min-h-screen flex-col">
        <LanguageProvider language={lang}>
          {signedIn ? (
            <div className="flex flex-1 flex-col bg-slate-50">
              <AdminHeader />
              <main className="container-page flex-1 py-8">{children}</main>
            </div>
          ) : (
            <LoginForm configured={getAdminConfig() !== null} />
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}
