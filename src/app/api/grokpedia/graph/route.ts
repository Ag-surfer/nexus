import { NextResponse } from "next/server";
import { getGraphData } from "@/services/grokpedia/queries";

// ---------------------------------------------------------------------------
// GET /api/grokpedia/graph — knowledge graph nodes and edges
// ---------------------------------------------------------------------------

export async function GET(): Promise<NextResponse> {
  try {
    const graph = getGraphData();
    return NextResponse.json(graph);
  } catch (err) {
    console.error("[api/grokpedia/graph] GET error:", err);
    return NextResponse.json({ nodes: [], edges: [] }, { status: 500 });
  }
}
