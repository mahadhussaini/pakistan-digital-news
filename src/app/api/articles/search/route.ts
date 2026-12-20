import { searchArticles } from "@/lib/search";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const category = searchParams.get("cat") || undefined;
  const sortBy = searchParams.get("sort") === "popular" ? "popular" : "latest";

  const results = await searchArticles({ query, category, sortBy });
  return Response.json(results);
}
