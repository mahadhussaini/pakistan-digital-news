import { VideoList } from "@/components/admin/VideoList";
import { newestFirst } from "@/lib/content";
import { getStoredVideos } from "@/lib/storage";

interface AdminVideosPageProps {
  searchParams: { status?: string };
}

export default async function AdminVideosPage({ searchParams }: AdminVideosPageProps) {
  // Straight from storage, not the public site's cache, so the list always shows the latest saves.
  const videos = newestFirst(await getStoredVideos());
  const status = searchParams.status === "created" || searchParams.status === "updated" ? searchParams.status : undefined;

  // `key` resets the list (and its notice) whenever the page is reloaded with a new status.
  return <VideoList key={status ?? "list"} initialVideos={videos} status={status} />;
}
