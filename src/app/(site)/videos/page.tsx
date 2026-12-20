import type { Metadata } from "next";
import { VideoCard } from "@/components/news/VideoCard";
import { getAllVideos } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export function generateMetadata(): Metadata {
  return { title: getDictionary(getLanguage()).videos };
}

export default async function VideosPage() {
  const lang = getLanguage();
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
