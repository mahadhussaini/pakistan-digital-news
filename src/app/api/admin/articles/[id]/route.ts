import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getStoredArticles, updateStoredArticle, deleteStoredArticle } from "@/lib/storage";
import { parseArticleInput, resolvePublishing } from "@/lib/article-input";
import { contentChanged } from "@/lib/content";

interface Params {
  params: { id: string };
}

const unauthorized = () =>
  NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
const notFound = () =>
  NextResponse.json({ success: false, message: "Article not found" }, { status: 404 });

export async function GET(_request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();
  const article = (await getStoredArticles()).find((a) => a.id === params.id);
  return article ? NextResponse.json({ success: true, article }) : notFound();
}

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const existing = (await getStoredArticles()).find((a) => a.id === params.id);
    if (!existing) return notFound();

    const parsed = parseArticleInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }

    const updated = await updateStoredArticle(params.id, {
      ...parsed.fields,
      ...resolvePublishing(parsed.publish, existing),
      author: { ...existing.author, name: parsed.authorName, nameUrdu: parsed.authorNameUrdu },
    });
    if (!updated) return notFound();
    contentChanged("articles");
    return NextResponse.json({ success: true, article: updated });
  } catch (error) {
    console.error("Error updating article:", error);
    return NextResponse.json({ success: false, message: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const deleted = await deleteStoredArticle(params.id);
    if (!deleted) return notFound();
    contentChanged("articles");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting article:", error);
    return NextResponse.json({ success: false, message: "Failed to delete article" }, { status: 500 });
  }
}
