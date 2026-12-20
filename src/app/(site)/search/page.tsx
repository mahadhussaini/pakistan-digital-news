import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/search/SearchClient";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export function generateMetadata(): Metadata {
  return { title: getDictionary(getLanguage()).searchTitle };
}

export default function SearchPage() {
  const t = getDictionary(getLanguage());

  return (
    <div className="container-page">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">{t.searchTitle}</h1>
      <Suspense fallback={<p className="py-16 text-center text-slate-500">{t.loading}</p>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
