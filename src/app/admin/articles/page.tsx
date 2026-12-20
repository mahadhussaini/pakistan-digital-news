import { ArticleList } from "@/components/admin/ArticleList";
import { getAllArticles } from "@/lib/content";

interface AdminArticlesPageProps {
  searchParams: { status?: string };
}

export default async function AdminArticlesPage({ searchParams }: AdminArticlesPageProps) {
  const articles = await getAllArticles();
  const status = searchParams.status === "created" || searchParams.status === "updated" ? searchParams.status : undefined;

  // `key` resets the list (and its notice) whenever the page is reloaded with a new status.
  return <ArticleList key={status ?? "list"} initialArticles={articles} status={status} />;
}
