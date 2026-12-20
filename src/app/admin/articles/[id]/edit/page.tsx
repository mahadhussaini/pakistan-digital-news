import Link from "next/link";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { getStoredArticles } from "@/lib/storage";

interface EditArticlePageProps {
  params: { id: string };
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const article = (await getStoredArticles()).find((a) => a.id === params.id);

  if (!article) {
    const t = getDictionary(getLanguage());
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="font-semibold text-slate-900">{t.adminNotFound}</p>
        <Link href="/admin/articles" className="btn-primary mt-4">
          {t.adminBack}
        </Link>
      </div>
    );
  }

  // `key` makes the form start fresh if a different article is opened.
  return <ArticleForm key={article.id} article={article} />;
}
