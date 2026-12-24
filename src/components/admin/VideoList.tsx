"use client";

import { useState } from "react";
import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { StatusNotice } from "@/components/admin/StatusNotice";
import { useLanguage } from "@/context/LanguageContext";
import { localePath, pick } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { youTubeThumbnail } from "@/lib/youtube";
import type { VideoItem } from "@/types/news";

interface VideoListProps {
  initialVideos: VideoItem[];
  status?: "created" | "updated";
}

export function VideoList({ initialVideos, status }: VideoListProps) {
  const { language, t } = useLanguage();
  const [videos, setVideos] = useState(initialVideos);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(
    status === "created" ? t.adminVideoCreated : status === "updated" ? t.adminUpdated : null
  );

  const [deleteTarget, setDeleteTarget] = useState<VideoItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const visible = q ? videos.filter((v) => [v.title, v.titleUrdu].some((s) => s.toLowerCase().includes(q))) : videos;

  const closeDelete = () => {
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/videos/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        setDeleteError(t.adminVideoDeleteError);
        return;
      }
      setVideos((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      setNotice(t.adminVideoDeleted);
      closeDelete();
    } catch {
      setDeleteError(t.adminVideoDeleteError);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.adminVideos}</h1>
          <p className="text-sm text-slate-500">
            {t.adminVideoTotal}: {videos.length}
          </p>
        </div>
        <Link href="/admin/videos/create" className="btn-primary">
          <Plus className="h-4 w-4" />
          {t.adminNewVideo}
        </Link>
      </div>

      {notice && <StatusNotice message={notice} onClose={() => setNotice(null)} />}

      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.adminVideoSearchPlaceholder}
          aria-label={t.adminVideoSearchPlaceholder}
          className="input ps-9"
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 text-start font-medium">{t.adminColTitle}</th>
              <th className="px-4 py-3 text-start font-medium">{t.adminColDate}</th>
              <th className="px-4 py-3 text-end font-medium">{t.adminColActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-12 text-center text-slate-500">
                  {t.adminVideoEmpty}
                </td>
              </tr>
            ) : (
              visible.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded bg-slate-900">
                        <RemoteImage src={youTubeThumbnail(v.youtubeId)} alt="" fill sizes="64px" className="object-cover" />
                      </div>
                      <span className="line-clamp-2 min-w-[12rem] font-medium text-slate-900">
                        {pick(language, v.titleUrdu, v.title)}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(v.publishedAt, language)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <a
                        href={localePath(language, `/videos/${v.id}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost p-2"
                        title={t.adminView}
                        aria-label={t.adminView}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Link href={`/admin/videos/${v.id}/edit`} className="btn-ghost px-3 py-1.5 text-emerald-700">
                        <Pencil className="h-4 w-4" />
                        {t.adminEdit}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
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
          heading={t.adminVideoDeleteTitle}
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
