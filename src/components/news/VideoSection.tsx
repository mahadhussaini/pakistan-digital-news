import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { VideoCard } from "@/components/news/VideoCard";
import { getDictionary, localePath } from "@/lib/i18n";
import type { Language, VideoItem } from "@/types/news";

/** The "Videos" block on the home page. Renders nothing when no videos have been added. */
export function VideoSection({ videos, lang }: { videos: VideoItem[]; lang: Language }) {
  if (videos.length === 0) return null;
  const t = getDictionary(lang);

  return (
    <section aria-labelledby="videos-title">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <h2 id="videos-title" className="section-title flex items-center gap-2">
          <PlayCircle className="h-5 w-5 text-red-600" aria-hidden="true" />
          {t.videos}
        </h2>
        <Link href={localePath(lang, "/videos")} className="text-sm font-semibold text-emerald-700 hover:underline">
          {t.viewAll}
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} lang={lang} />
        ))}
      </div>
    </section>
  );
}
