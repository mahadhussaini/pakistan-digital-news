import { MetadataRoute } from "next";
import { siteConfig, categoriesData, hasContactDetails } from "@/config/site";
import { getAllArticles, getAllVideos } from "@/lib/content";

// Built on each request so new articles and videos appear straight away.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, videos] = await Promise.all([getAllArticles(), getAllVideos()]);

  const videoEntries: MetadataRoute.Sitemap = videos.map((video) => ({
    url: `${siteConfig.url}/videos/${video.id}`,
    lastModified: new Date(video.updatedAt || video.publishedAt),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${siteConfig.url}/news/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt),
    changeFrequency: "daily",
    priority: article.featured ? 0.9 : 0.7,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categoriesData.map((category) => ({
    url: `${siteConfig.url}/category/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "always",
      priority: 1.0,
    },
    {
      url: `${siteConfig.url}/videos`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/search`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  if (hasContactDetails()) {
    staticEntries.push({
      url: `${siteConfig.url}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  return [...staticEntries, ...categoryEntries, ...articleEntries, ...videoEntries];
}
