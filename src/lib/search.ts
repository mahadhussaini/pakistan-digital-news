import { NewsArticle, SearchFilterOptions } from "@/types/news";
import { getAllArticles } from "@/lib/content";

/**
 * Modular Search Service
 * Searches across real persistent articles repository
 */
export async function searchArticles(options: SearchFilterOptions): Promise<NewsArticle[]> {
  const allArticles = await getAllArticles();
  const query = (options.query || "").trim().toLowerCase();
  const categoryFilter = options.category ? options.category.toLowerCase() : null;

  if (!query && !categoryFilter) {
    return allArticles;
  }

  const results = allArticles.filter((article) => {
    // Check Category filter
    if (categoryFilter && categoryFilter !== "all") {
      const matchCat =
        article.categorySlug.toLowerCase() === categoryFilter ||
        article.category.toLowerCase() === categoryFilter;
      if (!matchCat) return false;
    }

    if (!query) return true;

    // Search fields
    const titleMatch =
      article.title.toLowerCase().includes(query) ||
      article.titleUrdu.toLowerCase().includes(query);

    const excerptMatch =
      article.excerpt.toLowerCase().includes(query) ||
      article.excerptUrdu.toLowerCase().includes(query);

    const authorMatch =
      article.author.name.toLowerCase().includes(query) ||
      article.author.nameUrdu.toLowerCase().includes(query);

    const tagsMatch =
      article.tags.some((t) => t.toLowerCase().includes(query)) ||
      article.tagsUrdu.some((t) => t.toLowerCase().includes(query));

    const contentMatch = article.content.some((block) => {
      if (block.type === "paragraph" || block.type === "heading") {
        return (
          block.text.toLowerCase().includes(query) ||
          (block.textUrdu && block.textUrdu.toLowerCase().includes(query))
        );
      }
      if (block.type === "quote") {
        return (
          block.text.toLowerCase().includes(query) ||
          (block.textUrdu && block.textUrdu.toLowerCase().includes(query))
        );
      }
      return false;
    });

    return titleMatch || excerptMatch || authorMatch || tagsMatch || contentMatch;
  });

  if (options.sortBy === "popular") {
    results.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    results.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  return results;
}
