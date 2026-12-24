import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ArticleShare } from "@/components/article/ArticleShare";
import { VideoCard } from "@/components/news/VideoCard";
import { VideoPlayer } from "@/components/news/VideoPlayer";
import { siteConfig } from "@/config/site";
import { getAllVideos, getVideoById } from "@/lib/content";
import { getDictionary, localePath, pick } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";
import { formatDate } from "@/lib/utils";
import { youTubeEmbedUrl, youTubeThumbnail, youTubeWatchUrl } from "@/lib/youtube";

interface VideoPageProps {
  params: { lang: string; id: string };
}

export async function generateMetadata({ params }: VideoPageProps): Promise<Metadata> {
  const video = await getVideoById(params.id);
  if (!video) return {};

  const lang = pageLanguage(params);
  const title = pick(lang, video.titleUrdu, video.title);
  const description = pick(lang, video.descriptionUrdu, video.description).slice(0, 200) || undefined;

  return {
    title,
    description,
    alternates: languageAlternates(lang, `/videos/${video.id}`),
    openGraph: {
      type: "video.other",
      title,
      description,
      url: `${siteConfig.url}${localePath(lang, `/videos/${video.id}`)}`,
      images: [{ url: youTubeThumbnail(video.youtubeId), alt: title }],
    },
  };
}

export default async function VideoPage({ params }: VideoPageProps) {
  const video = await getVideoById(params.id);
  if (!video) notFound();

  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const title = pick(lang, video.titleUrdu, video.title);
  const description = pick(lang, video.descriptionUrdu, video.description);
  const more = (await getAllVideos()).filter((v) => v.id !== video.id).slice(0, 3);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: title,
    description: description || title,
    thumbnailUrl: [youTubeThumbnail(video.youtubeId)],
    uploadDate: video.publishedAt,
    embedUrl: youTubeEmbedUrl(video.youtubeId),
    inLanguage: lang,
    publisher: { "@type": "NewsMediaOrganization", name: siteConfig.name },
  };

  return (
    <div className="container-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />

      <article className="mx-auto max-w-3xl">
        <VideoPlayer youtubeId={video.youtubeId} title={title} />

        <h1 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <time dateTime={video.publishedAt}>{formatDate(video.publishedAt, lang)}</time>
            <a
              href={youTubeWatchUrl(video.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
            >
              {t.watchOnYouTube}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </p>
          <ArticleShare title={title} />
        </div>

        {description && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-slate-800">{description}</p>}
      </article>

      {more.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-8">
          <h2 className="section-title mb-4">{t.moreVideos}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <VideoCard key={item.id} video={item} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
