import { VideoList } from "@/components/admin/VideoList";
import { getAllVideos } from "@/lib/content";

interface AdminVideosPageProps {
  searchParams: { status?: string };
}

export default async function AdminVideosPage({ searchParams }: AdminVideosPageProps) {
  const videos = await getAllVideos();
  const status = searchParams.status === "created" || searchParams.status === "updated" ? searchParams.status : undefined;

  // `key` resets the list (and its notice) whenever the page is reloaded with a new status.
  return <VideoList key={status ?? "list"} initialVideos={videos} status={status} />;
}
