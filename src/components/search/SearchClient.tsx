"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { NewsCard } from "@/components/news/NewsCard";
import { categoriesData } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";
import type { NewsArticle } from "@/types/news";

export function SearchClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { language, t } = useLanguage();

  const query = searchParams.get("q") || "";
  const category = searchParams.get("cat") || "";

  const [input, setInput] = useState(query);
  const [results, setResults] = useState<NewsArticle[]>([]);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => setInput(query), [query]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("cat", category);

    setStatus("loading");
    fetch(`/api/articles/search?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        return res.json() as Promise<NewsArticle[]>;
      })
      .then((found) => {
        if (cancelled) return;
        setResults(found);
        setStatus("done");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [query, category]);

  const update = (next: { q?: string; cat?: string }) => {
    const params = new URLSearchParams();
    const q = (next.q ?? query).trim();
    const cat = next.cat ?? category;
    if (q) params.set("q", q);
    if (cat) params.set("cat", cat);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="space-y-6">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: input });
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="input ps-10"
          />
        </div>
        <button type="submit" className="btn-primary">
          {t.search}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {[{ slug: "", label: t.allCategories }, ...categoriesData.map((c) => ({
          slug: c.slug,
          label: language === "ur" ? c.nameUrdu : c.name,
        }))].map((c) => (
          <button
            key={c.slug || "all"}
            type="button"
            onClick={() => update({ cat: c.slug })}
            aria-pressed={category === c.slug}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              category === c.slug ? "bg-emerald-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {status === "loading" ? (
        <p className="flex items-center justify-center gap-2 py-16 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> {t.loading}
        </p>
      ) : status === "error" ? (
        <p role="alert" className="card p-10 text-center text-slate-600">
          {t.searchError}
        </p>
      ) : results.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-slate-900">{t.noResults}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {results.length} {t.results}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((article) => (
              <NewsCard key={article.id} article={article} lang={language} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
