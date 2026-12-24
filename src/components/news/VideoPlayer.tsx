"use client";

import { useState } from "react";
import { RemoteImage } from "@/components/RemoteImage";
import { Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { youTubeEmbedUrl, youTubeThumbnail } from "@/lib/youtube";

/**
 * Shows the video's still image until the visitor presses play, then loads
 * YouTube's player. Nothing from YouTube runs before that click.
 */
export function VideoPlayer({ youtubeId, title }: { youtubeId: string; title: string }) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
      {playing ? (
        <iframe
          src={`${youTubeEmbedUrl(youtubeId)}&autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`${t.playVideo}: ${title}`}>
          <RemoteImage
            src={youTubeThumbnail(youtubeId)}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover opacity-90 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition-transform group-hover:scale-110">
              <Play className="h-9 w-9 translate-x-1 fill-current" aria-hidden="true" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
