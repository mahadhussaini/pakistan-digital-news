"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, CalendarClock, FileText, Loader2, Save, Send } from "lucide-react";
import { categoriesData } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";
import { blocksToText } from "@/lib/article-body";
import type { ArticleFormInput, PublishMode } from "@/lib/article-input";
import { publishState, toPakistanInput } from "@/lib/publishing";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

interface ArticleFormProps {
  article?: NewsArticle;
}

/** The publishing option an article starts with in the form. */
function initialPublishing(article?: NewsArticle): Pick<ArticleFormInput, "publishMode" | "publishAt"> {
  if (!article) return { publishMode: "now", publishAt: "" };
  switch (publishState(article)) {
    case "draft":
      return { publishMode: "draft", publishAt: "" };
    case "scheduled":
      return { publishMode: "schedule", publishAt: toPakistanInput(article.publishedAt) };
    case "published":
      return { publishMode: "now", publishAt: "" };
  }
}

function initialValues(article?: NewsArticle): ArticleFormInput {
  if (!article) {
    return {
      titleUrdu: "",
      title: "",
      excerptUrdu: "",
      excerpt: "",
      bodyUrdu: "",
      bodyEnglish: "",
      category: categoriesData[0].id,
      image: "",
      authorNameUrdu: "",
      authorName: "",
      ...initialPublishing(),
    };
  }
  return {
    ...initialPublishing(article),
    titleUrdu: article.titleUrdu,
    title: article.title,
    excerptUrdu: article.excerptUrdu,
    excerpt: article.excerpt,
    bodyUrdu: blocksToText(article.content, "ur"),
    bodyEnglish: blocksToText(article.content, "en"),
    category: article.category,
    image: article.image,
    authorNameUrdu: article.author.nameUrdu,
    authorName: article.author.name,
  };
}

/** One form for both adding and editing an article. */
export function ArticleForm({ article }: ArticleFormProps) {
  const router = useRouter();
  const { language, t, dir } = useLanguage();
  const isEdit = Boolean(article);
  // Whether the article was already live when the form opened ("now" then keeps it live as it is).
  const [wasLive] = useState(() => !!article && publishState(article) === "published");

  const [values, setValues] = useState<ArticleFormInput>(() => initialValues(article));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof ArticleFormInput) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(isEdit ? `/api/admin/articles/${article!.id}` : "/api/admin/articles", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || t.adminSaveError);
        return;
      }
      router.push(`/admin/articles?status=${isEdit ? "updated" : "created"}`);
      router.refresh();
    } catch {
      setError(t.adminNetworkError);
    } finally {
      setSaving(false);
    }
  };

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  const saveLabel =
    values.publishMode === "draft"
      ? t.adminSaveDraft
      : values.publishMode === "schedule"
        ? t.adminSchedule
        : wasLive
          ? t.adminSave
          : t.adminPublish;

  const publishOptions: { mode: PublishMode; label: string; icon: typeof Send }[] = [
    { mode: "now", label: wasLive ? t.adminPublishKeep : t.adminPublishNow, icon: Send },
    { mode: "schedule", label: t.adminPublishSchedule, icon: CalendarClock },
    { mode: "draft", label: t.adminPublishDraft, icon: FileText },
  ];

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/articles" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
          <BackIcon className="h-4 w-4" />
          {t.adminBack}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{isEdit ? t.adminEditArticle : t.adminNewArticle}</h1>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {/* Basics */}
      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">{t.adminSectionBasics}</legend>
        <h2 className="text-lg font-semibold text-slate-900">{t.adminSectionBasics}</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="label">{t.adminFieldCategory}</label>
            <select id="category" value={values.category} onChange={set("category")} className="input">
              {categoriesData.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === "ur" ? c.nameUrdu : c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="image" className="label">{t.adminFieldImage}</label>
            <input
              id="image"
              type="url"
              value={values.image}
              onChange={set("image")}
              placeholder="https://"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="authorNameUrdu" className="label">{t.adminFieldAuthorUrdu}</label>
            <input id="authorNameUrdu" lang="ur" dir="rtl"value={values.authorNameUrdu} onChange={set("authorNameUrdu")} className="input" />
          </div>
          <div>
            <label htmlFor="authorName" className="label">{t.adminFieldAuthorEnglish}</label>
            <input id="authorName" lang="en" dir="ltr"value={values.authorName} onChange={set("authorName")} className="input" />
          </div>
        </div>

        {/^https:\/\/\S+$/.test(values.image) && (
          // eslint-disable-next-line @next/next/no-img-element -- live preview of any pasted link
          <img src={values.image} alt="" className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-cover" />
        )}
      </fieldset>

      {/* Publishing */}
      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">{t.adminSectionPublishing}</legend>
        <h2 className="text-lg font-semibold text-slate-900">{t.adminSectionPublishing}</h2>

        <div className="grid gap-2 sm:grid-cols-3">
          {publishOptions.map(({ mode, label, icon: Icon }) => (
            <label
              key={mode}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 has-[:focus-visible]:ring-offset-1",
                values.publishMode === mode
                  ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              )}
            >
              <input
                type="radio"
                name="publishMode"
                value={mode}
                checked={values.publishMode === mode}
                onChange={() => setValues((v) => ({ ...v, publishMode: mode }))}
                className="sr-only"
              />
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {label}
            </label>
          ))}
        </div>

        {values.publishMode === "schedule" && (
          <div className="max-w-xs">
            <label htmlFor="publishAt" className="label">{t.adminPublishAt}</label>
            <input
              id="publishAt"
              type="datetime-local"
              required
              dir="ltr"
              value={values.publishAt}
              onChange={set("publishAt")}
              aria-describedby="publishAt-hint"
              className="input"
            />
            <p id="publishAt-hint" className="mt-1.5 text-xs text-slate-500">{t.adminPublishAtHint}</p>
          </div>
        )}
      </fieldset>

      <LanguageSection
        lang="ur"
        heading={t.adminSectionUrdu}
        values={values}
        set={set}
        t={t}
      />
      <LanguageSection
        lang="en"
        heading={t.adminSectionEnglish}
        values={values}
        set={set}
        t={t}
      />

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-slate-200 bg-slate-50/95 px-4 py-4 backdrop-blur">
        <Link href="/admin/articles" className="btn-secondary">
          {t.adminCancel}
        </Link>
        <button type="submit" disabled={saving} className="btn-primary min-w-[8rem]">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? t.adminSaving : saveLabel}
        </button>
      </div>
    </form>
  );
}

interface LanguageSectionProps {
  lang: "ur" | "en";
  heading: string;
  values: ArticleFormInput;
  set: (field: keyof ArticleFormInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  t: ReturnType<typeof useLanguage>["t"];
}

function LanguageSection({ lang, heading, values, set, t }: LanguageSectionProps) {
  const ur = lang === "ur";
  const fields = ur
    ? ({ title: "titleUrdu", excerpt: "excerptUrdu", body: "bodyUrdu" } as const)
    : ({ title: "title", excerpt: "excerpt", body: "bodyEnglish" } as const);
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
          value={values[fields.title]}
          onChange={set(fields.title)}
          className="input text-lg font-semibold"
        />
      </div>

      <div>
        <label htmlFor={fields.excerpt} className="label">{t.adminFieldSummary}</label>
        <textarea
          id={fields.excerpt}
          lang={lang}
          dir={dir}
          rows={2}
          value={values[fields.excerpt]}
          onChange={set(fields.excerpt)}
          className="input"
        />
      </div>

      <div>
        <label htmlFor={fields.body} className="label">{t.adminFieldBody}</label>
        <textarea
          id={fields.body}
          lang={lang}
          dir={dir}
          rows={12}
          value={values[fields.body]}
          onChange={set(fields.body)}
          aria-describedby={`${fields.body}-hint`}
          className="input leading-relaxed"
        />
        <p id={`${fields.body}-hint`} className="mt-1.5 text-xs text-slate-500">
          {t.adminBodyHint}
        </p>
      </div>
    </fieldset>
  );
}
