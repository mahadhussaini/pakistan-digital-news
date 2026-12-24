"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FileText, Languages, LogOut, MonitorX, PlayCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { localePath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import LogoMark from "@/components/layout/LogoMark";

export function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { language, t, toggleLanguage } = useLanguage();

  const logout = async (everywhere = false) => {
    if (everywhere && !window.confirm(t.adminLogoutEverywhereConfirm)) return;
    await fetch(`/api/admin/logout${everywhere ? "?everywhere=1" : ""}`, { method: "POST" }).catch(() => undefined);
    router.push("/admin/login");
    router.refresh();
  };

  const links = [
    { href: "/admin/articles", label: t.adminArticles, icon: FileText, active: pathname.startsWith("/admin/articles") },
    { href: "/admin/videos", label: t.adminVideos, icon: PlayCircle, active: pathname.startsWith("/admin/videos") },
  ];

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin/articles" className="flex items-center gap-2">
            <LogoMark className="h-8 w-8 text-xs" />
            <span className="flex flex-col leading-tight">
              <span className="font-bold text-slate-900">{t.siteName}</span>
              <span className="text-xs text-slate-500">{t.adminTitle}</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "btn px-3 py-1.5",
                  active ? "bg-emerald-50 text-emerald-800" : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1">
          <button type="button" onClick={toggleLanguage} className="btn-ghost px-3 py-1.5" title={t.switchLanguageLabel}>
            <Languages className="h-4 w-4" />
            {t.switchLanguage}
          </button>
          <a href={localePath(language)} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1.5">
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">{t.adminViewSite}</span>
          </a>
          <button type="button" onClick={() => logout()} className="btn-ghost px-3 py-1.5">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t.adminLogout}</span>
          </button>
          <button
            type="button"
            onClick={() => logout(true)}
            className="btn-ghost px-3 py-1.5"
            title={t.adminLogoutEverywhere}
            aria-label={t.adminLogoutEverywhere}
          >
            <MonitorX className="h-4 w-4" />
            <span className="hidden lg:inline">{t.adminLogoutEverywhere}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
