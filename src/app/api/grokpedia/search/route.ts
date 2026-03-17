import { NextRequest, NextResponse } from "next/server";
import { fullTextSearch } from "@/services/grokpedia/fts";

// ---------------------------------------------------------------------------
// GET /api/grokpedia/search?q=term — FTS5 full-text search
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest): Promise<NextResponse> {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const limit = Math.min(
    parseInt(request.nextUrl.searchParams.get("limit") ?? "20", 10),
    50,
  );

  if (!q.trim()) {
    return NextResponse.json({ results: [], query: q });
  }

  const results = fullTextSearch(q.trim(), limit);

  return NextResponse.json({ results, query: q });
}
