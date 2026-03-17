import { NextRequest, NextResponse } from "next/server";
import {
  listArticles,
  getArticleCount,
} from "@/services/grokpedia/queries";
import { invokeAgent } from "@/agents/router";

// ---------------------------------------------------------------------------
// GET /api/grokpedia — list articles with optional filters
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = request.nextUrl.searchParams;

  const domain = params.get("domain") ?? undefined;
  const status = params.get("status") ?? "published";
  const sort = (params.get("sort") ?? "recent") as "recent" | "popular" | "confidence";
  const limit = Math.min(parseInt(params.get("limit") ?? "20", 10), 100);
  const offset = parseInt(params.get("offset") ?? "0", 10);

  try {
    const articles = listArticles({ domain, status, sort, limit, offset });
    const total = getArticleCount();
    return NextResponse.json({ articles, total });
  } catch (err) {
    console.error("[api/grokpedia] GET error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST /api/grokpedia — generate a new article via HERMES
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: { topic?: string; domain?: string };
  try {
    body = (await request.json()) as { topic?: string; domain?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { topic, domain } = body;
  if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
    return NextResponse.json({ error: "topic is required" }, { status: 400 });
  }

  const result = await invokeAgent({
    action: "synthesize_article",
    payload: { topic: topic.trim(), domain: domain ?? null },
  });

  const data = result.data as Record<string, unknown>;

  return NextResponse.json(
    {
      article: data,
      jobStatus: "complete",
      articleId: data.articleId,
      slug: data.slug,
    },
    { status: 201 },
  );
}
