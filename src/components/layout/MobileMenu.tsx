"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { categoriesData } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";
import { localePath, splitLocalePath } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const DESKTOP_QUERY = "(min-width: 768px)";

/** The ☰ button and side panel that lists every section. Shown on phones and small tablets only. */
export function MobileMenu() {
  const pathname = usePathname();
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const button = buttonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    // If the window grows to desktop width, the menu would be hidden but the page still locked.
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => desktop.matches && setOpen(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      button?.focus();
    };
  }, [open]);

  const items = [
    { href: "/", label: t.home },
    ...categoriesData.map((c) => ({ href: `/category/${c.slug}`, label: language === "ur" ? c.nameUrdu : c.name })),
  ];
  const extras = [
    { href: "/videos", label: t.videos },
    { href: "/search", label: t.search },
    { href: "/other-sources", label: t.otherSources },
    { href: "/about", label: t.about },
  ];

  // Hrefs above are without the language; compare against the current address without it too.
  const currentPath = splitLocalePath(pathname).path;
  const isActive = (href: string) => (href === "/" ? currentPath === "/" : currentPath.startsWith(href));

  const renderLink = ({ href, label }: { href: string; label: string }) => {
    const active = isActive(href);
    return (
      <li key={href}>
        <Link
          href={localePath(language, href)}
          onClick={close}
          aria-current={active ? "page" : undefined}
          className={cn(
            "block rounded-lg px-3 py-2.5 font-medium transition-colors",
            active ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-100"
          )}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        className="btn-ghost px-2.5 md:hidden"
        aria-label={t.openMenu}
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Rendered into <body>: the header's blur effect would otherwise trap the panel inside the header. */}
      {open &&
        createPortal(
          <div id="mobile-menu" role="dialog" aria-modal="true" aria-label={t.menu} className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-slate-900/50" onClick={close} aria-hidden="true" />
            <div className="absolute inset-y-0 end-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <span className="font-bold text-slate-900">{t.menu}</span>
                <button ref={closeRef} type="button" onClick={close} className="btn-ghost p-2" aria-label={t.closeMenu}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label={t.categories} className="flex-1 overflow-y-auto p-3">
                <ul className="space-y-1">{items.map(renderLink)}</ul>
                <ul className="mt-3 space-y-1 border-t border-slate-200 pt-3">{extras.map(renderLink)}</ul>
              </nav>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
