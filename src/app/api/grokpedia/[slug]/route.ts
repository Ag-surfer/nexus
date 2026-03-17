import { NextRequest, NextResponse } from "next/server";
import {
  getArticleBySlug,
  getSourcesByArticle,
  getBacklinksFrom,
  getBacklinksTo,
  deleteArticle,
} from "@/services/grokpedia/queries";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

// ---------------------------------------------------------------------------
// GET /api/grokpedia/[slug] — single article with sources and backlinks
// ---------------------------------------------------------------------------

export async function GET(
  _request: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  const { slug } = await params;

  const article = getArticleBySlug(slug);
  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const sources = getSourcesByArticle(article.id);
  const backlinksFrom = getBacklinksFrom(article.id); // articles this one links TO
  const backlinksTo = getBacklinksTo(article.id);     // articles that link to this one

  return NextResponse.json({
    ...article,
    sources,
    referencedBy: backlinksTo.map((a) => ({ slug: a.slug, title: a.title, domain: a.domain ?? "" })),
    references: backlinksFrom.map((a) => ({ slug: a.slug, title: a.title, domain: a.domain ?? "" })),
  });
}

// ---------------------------------------------------------------------------
// DELETE /api/grokpedia/[slug] — delete article + cascade sources/backlinks
// ---------------------------------------------------------------------------

export async function DELETE(
  _request: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  const { slug } = await params;

  const article = getArticleBySlug(slug);
  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const deleted = deleteArticle(article.id);
  if (!deleted) {
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true, slug });
}
