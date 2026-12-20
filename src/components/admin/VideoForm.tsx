"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Save } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { VideoFormInput } from "@/lib/video-input";
import { parseYouTubeId, youTubeThumbnail, youTubeWatchUrl } from "@/lib/youtube";
import type { VideoItem } from "@/types/news";

function initialValues(video?: VideoItem): VideoFormInput {
  if (!video) return { url: "", titleUrdu: "", title: "", descriptionUrdu: "", description: "" };
  return {
    url: youTubeWatchUrl(video.youtubeId),
    titleUrdu: video.titleUrdu,
    title: video.title,
    descriptionUrdu: video.descriptionUrdu,
    description: video.description,
  };
}

/** One form for both adding and editing a video. */
export function VideoForm({ video }: { video?: VideoItem }) {
  const router = useRouter();
  const { t, dir } = useLanguage();
  const isEdit = Boolean(video);

  const [values, setValues] = useState<VideoFormInput>(() => initialValues(video));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof VideoFormInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const youtubeId = parseYouTubeId(values.url);
  const showUrlError = values.url.trim() !== "" && !youtubeId;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(isEdit ? `/api/admin/videos/${video!.id}` : "/api/admin/videos", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || t.adminVideoSaveError);
        return;
      }
      router.push(`/admin/videos?status=${isEdit ? "updated" : "created"}`);
      router.refresh();
    } catch {
      setError(t.adminNetworkError);
    } finally {
      setSaving(false);
    }
  };

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/videos" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <BackIcon className="h-4 w-4" />
          {t.adminVideoBack}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{isEdit ? t.adminEditVideo : t.adminNewVideo}</h1>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">{t.adminSectionVideo}</legend>
        <h2 className="text-lg font-semibold text-slate-900">{t.adminSectionVideo}</h2>

        <div>
          <label htmlFor="url" className="label">
            {t.adminFieldVideoUrl}
            <span className="ms-1 text-red-600" aria-hidden>*</span>
          </label>
          <input
            id="url"
            type="url"
            dir="ltr"
            required
            value={values.url}
            onChange={set("url")}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-describedby="url-hint"
            aria-invalid={showUrlError}
            className="input"
          />
          <p id="url-hint" className={`mt-1.5 text-xs ${showUrlError ? "text-red-600" : "text-slate-500"}`}>
            {showUrlError ? t.adminVideoUrlInvalid : t.adminVideoUrlHint}
          </p>
        </div>

        {youtubeId && (
          // eslint-disable-next-line @next/next/no-img-element -- live preview of the pasted link
          <img src={youTubeThumbnail(youtubeId)} alt="" className="aspect-video w-full rounded-lg bg-slate-900 object-cover" />
        )}
      </fieldset>

      <LanguageSection lang="ur" heading={t.adminSectionUrdu} values={values} set={set} t={t} />
      <LanguageSection lang="en" heading={t.adminSectionEnglish} values={values} set={set} t={t} />

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-slate-200 bg-slate-50/95 px-4 py-4 backdrop-blur">
        <Link href="/admin/videos" className="btn-secondary">
          {t.adminCancel}
        </Link>
        <button type="submit" disabled={saving || showUrlError} className="btn-primary min-w-[8rem]">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? t.adminSaving : t.adminSave}
        </button>
      </div>
    </form>
  );
}

interface LanguageSectionProps {
  lang: "ur" | "en";
  heading: string;
  values: VideoFormInput;
  set: (field: keyof VideoFormInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  t: ReturnType<typeof useLanguage>["t"];
}

function LanguageSection({ lang, heading, values, set, t }: LanguageSectionProps) {
  const ur = lang === "ur";
  const fields = ur
    ? ({ title: "titleUrdu", description: "descriptionUrdu" } as const)
    : ({ title: "title", description: "description" } as const);
  const dir = ur ? "rtl" : "ltr";

  return (
    <fieldset className="card space-y-4 p-6">
      <legend className="sr-only">{heading}</legend>
      <h2 className="text-lg font-semibold text-slate-900">{heading}</h2>

      <div>
        <label htmlFor={fields.title} className="label">
          {t.adminFieldTitle}
          {ur && <span className="ms-1 text-red-600" aria-hidden>*</span>}
        </label>
        <input
          id={fields.title}
          lang={lang}
          dir={dir}
          required={ur}
          maxLength={300}
          value={values[fields.title]}
          onChange={set(fields.title)}
          className="input text-lg font-semibold"
        />
      </div>

      <div>
        <label htmlFor={fields.description} className="label">{t.adminFieldDescription}</label>
        <textarea
          id={fields.description}
          lang={lang}
          dir={dir}
          rows={5}
          maxLength={5000}
          value={values[fields.description]}
          onChange={set(fields.description)}
          className="input leading-relaxed"
        />
      </div>
    </fieldset>
  );
}
