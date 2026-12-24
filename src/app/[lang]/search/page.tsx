import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/search/SearchClient";
import { getDictionary } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface SearchPageProps {
  params: { lang: string };
}

export function generateMetadata({ params }: SearchPageProps): Metadata {
  const lang = pageLanguage(params);
  return { title: getDictionary(lang).searchTitle, alternates: languageAlternates(lang, "/search") };
}

export default function SearchPage({ params }: SearchPageProps) {
  const t = getDictionary(pageLanguage(params));

  return (
    <div className="container-page">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">{t.searchTitle}</h1>
      <Suspense fallback={<p className="py-16 text-center text-slate-500">{t.loading}</p>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
