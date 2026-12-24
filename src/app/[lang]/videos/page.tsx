import type { Metadata } from "next";
import { VideoCard } from "@/components/news/VideoCard";
import { getAllVideos } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface VideosPageProps {
  params: { lang: string };
}

export function generateMetadata({ params }: VideosPageProps): Metadata {
  const lang = pageLanguage(params);
  return { title: getDictionary(lang).videos, alternates: languageAlternates(lang, "/videos") };
}

export default async function VideosPage({ params }: VideosPageProps) {
  const lang = pageLanguage(params);
  const t = getDictionary(lang);
  const videos = await getAllVideos();

  return (
    <div className="container-page">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">{t.videos}</h1>

      {videos.length === 0 ? (
        <p className="card p-10 text-center text-slate-500">{t.noVideos}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
