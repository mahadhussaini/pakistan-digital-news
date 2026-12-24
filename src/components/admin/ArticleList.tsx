"use client";

import { useState } from "react";
import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { StatusNotice } from "@/components/admin/StatusNotice";
import { categoriesData } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";
import { localePath, pick } from "@/lib/i18n";
import { publishState, type PublishState } from "@/lib/publishing";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

interface ArticleListProps {
  initialArticles: NewsArticle[];
  status?: "created" | "updated";
}

/** "Draft" or "Scheduled · <time>" under an article's title. Live articles show nothing. */
function StatusBadge({ article }: { article: NewsArticle }) {
  const { language, t } = useLanguage();
  const state = publishState(article);
  if (state === "published") return null;

  return (
    <span
      className={cn(
        "mt-1 inline-block rounded px-1.5 py-0.5 text-xs font-medium",
        state === "draft" ? "bg-slate-100 text-slate-700" : "bg-amber-50 text-amber-800"
      )}
    >
      {state === "draft" ? t.adminStatusDraft : `${t.adminStatusScheduled} · ${formatDateTime(article.publishedAt, language)}`}
    </span>
  );
}

export function ArticleList({ initialArticles, status }: ArticleListProps) {
  const { language, t } = useLanguage();
  const [articles, setArticles] = useState(initialArticles);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [state, setState] = useState<PublishState | "">("");
  const [notice, setNotice] = useState<string | null>(
    status === "created" ? t.adminCreated : status === "updated" ? t.adminUpdated : null
  );

  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const visible = articles.filter((a) => {
    if (category && a.categorySlug !== category) return false;
    if (state && publishState(a) !== state) return false;
    if (!q) return true;
    return [a.title, a.titleUrdu, a.author.name, a.author.nameUrdu].some((s) => s?.toLowerCase().includes(q));
  });

  const closeDelete = () => {
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/articles/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        setDeleteError(t.adminDeleteError);
        return;
      }
      setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setNotice(t.adminDeleted);
      closeDelete();
    } catch {
      setDeleteError(t.adminDeleteError);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.adminArticles}</h1>
          <p className="text-sm text-slate-500">
            {t.adminTotal}: {articles.length}
          </p>
        </div>
        <Link href="/admin/articles/create" className="btn-primary">
          <Plus className="h-4 w-4" />
          {t.adminNewArticle}
        </Link>
      </div>

      {notice && <StatusNotice message={notice} onClose={() => setNotice(null)} />}

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.adminSearchPlaceholder}
            aria-label={t.adminSearchPlaceholder}
            className="input ps-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label={t.adminColCategory}
          className="input w-auto"
        >
          <option value="">{t.allCategories}</option>
          {categoriesData.map((c) => (
            <option key={c.slug} value={c.slug}>
              {language === "ur" ? c.nameUrdu : c.name}
            </option>
          ))}
        </select>
        <select
          value={state}
          onChange={(e) => setState(e.target.value as PublishState | "")}
          aria-label={t.adminStatusAll}
          className="input w-auto"
        >
          <option value="">{t.adminStatusAll}</option>
          <option value="published">{t.adminStatusPublished}</option>
          <option value="scheduled">{t.adminStatusScheduled}</option>
          <option value="draft">{t.adminStatusDraft}</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 text-start font-medium">{t.adminColTitle}</th>
              <th className="px-4 py-3 text-start font-medium">{t.adminColCategory}</th>
              <th className="px-4 py-3 text-start font-medium">{t.adminColDate}</th>
              <th className="px-4 py-3 text-end font-medium">{t.adminColActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-slate-500">
                  {t.adminEmpty}
                </td>
              </tr>
            ) : (
              visible.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                        {a.image && <RemoteImage src={a.image} alt="" fill sizes="56px" className="object-cover" />}
                      </div>
                      <div className="min-w-[12rem]">
                        <span className="line-clamp-2 font-medium text-slate-900">
                          {pick(language, a.titleUrdu, a.title)}
                        </span>
                        <StatusBadge article={a} />
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {language === "ur" ? a.categoryUrdu : a.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(a.publishedAt, language)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <a
                        href={localePath(language, `/news/${a.slug}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost p-2"
                        title={publishState(a) === "published" ? t.adminView : t.adminPreview}
                        aria-label={publishState(a) === "published" ? t.adminView : t.adminPreview}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Link href={`/admin/articles/${a.id}/edit`} className="btn-ghost px-3 py-1.5 text-emerald-700">
                        <Pencil className="h-4 w-4" />
                        {t.adminEdit}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        className="btn-ghost px-3 py-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        {t.adminDelete}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <ConfirmDeleteDialog
          heading={t.adminDeleteTitle}
          itemTitle={pick(language, deleteTarget.titleUrdu, deleteTarget.title)}
          error={deleteError}
          deleting={deleting}
          onCancel={closeDelete}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
