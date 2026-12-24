import { ArticleList } from "@/components/admin/ArticleList";
import { newestFirst } from "@/lib/content";
import { getStoredArticles } from "@/lib/storage";

interface AdminArticlesPageProps {
  searchParams: { status?: string };
}

export default async function AdminArticlesPage({ searchParams }: AdminArticlesPageProps) {
  // Straight from storage, not the public site's cache, so the list always shows the latest saves.
  const articles = newestFirst(await getStoredArticles());
  const status = searchParams.status === "created" || searchParams.status === "updated" ? searchParams.status : undefined;

  // `key` resets the list (and its notice) whenever the page is reloaded with a new status.
  return <ArticleList key={status ?? "list"} initialArticles={articles} status={status} />;
}
