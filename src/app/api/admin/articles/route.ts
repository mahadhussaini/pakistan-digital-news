import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getStoredArticles, createStoredArticle } from "@/lib/storage";
import { parseArticleInput, resolvePublishing, slugify } from "@/lib/article-input";
import { contentChanged } from "@/lib/content";

const unauthorized = () =>
  NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

export async function GET() {
  if (!(await getAdminSession())) return unauthorized();
  const articles = await getStoredArticles();
  return NextResponse.json({ success: true, articles });
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const parsed = parseArticleInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }

    const now = Date.now();
    const created = await createStoredArticle({
      ...parsed.fields,
      slug: slugify(parsed.fields.title) || `article-${now}`,
      author: {
        id: `auth-${now}`,
        name: parsed.authorName,
        nameUrdu: parsed.authorNameUrdu,
        avatar: "",
        role: "",
        roleUrdu: "",
      },
      tags: [],
      tagsUrdu: [],
      ...resolvePublishing(parsed.publish, undefined, now),
      views: 0,
    });

    contentChanged("articles");
    return NextResponse.json({ success: true, article: created }, { status: 201 });
  } catch (error) {
    console.error("Error creating article:", error);
    return NextResponse.json({ success: false, message: "Failed to create article" }, { status: 500 });
  }
}
