import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import { Play } from "lucide-react";
import { localePath, pick } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { youTubeThumbnail } from "@/lib/youtube";
import type { Language, VideoItem } from "@/types/news";

/** One video teaser: thumbnail with a play mark, title and date. Links to the video's own page. */
export function VideoCard({ video, lang }: { video: VideoItem; lang: Language }) {
  const title = pick(lang, video.titleUrdu, video.title);

  return (
    <Link href={localePath(lang, `/videos/${video.id}`)} className="group card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-video w-full bg-slate-900">
        <RemoteImage
          src={youTubeThumbnail(video.youtubeId)}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover opacity-90 transition-opacity group-hover:opacity-100"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
            <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
          </span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-emerald-700">{title}</h3>
        <p className="mt-2 text-xs text-slate-500">
          <time dateTime={video.publishedAt}>{formatDate(video.publishedAt, lang)}</time>
        </p>
      </div>
    </Link>
  );
}
