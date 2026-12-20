import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getLanguage } from "@/lib/language";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 py-8">{children}</main>
      <SiteFooter lang={getLanguage()} />
    </>
  );
}
