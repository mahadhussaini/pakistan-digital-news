import Link from "next/link";
import { VideoForm } from "@/components/admin/VideoForm";
import { getStoredVideos } from "@/lib/storage";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

interface EditVideoPageProps {
  params: { id: string };
}

export default async function EditVideoPage({ params }: EditVideoPageProps) {
  // Straight from storage, so the form is filled with the current data.
  const video = (await getStoredVideos()).find((v) => v.id === params.id);

  if (!video) {
    const t = getDictionary(getLanguage());
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="font-semibold text-slate-900">{t.adminVideoNotFound}</p>
        <Link href="/admin/videos" className="btn-primary mt-4">
          {t.adminVideoBack}
        </Link>
      </div>
    );
  }

  // `key` makes the form start fresh if a different video is opened.
  return <VideoForm key={video.id} video={video} />;
}
