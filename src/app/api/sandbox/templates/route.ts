import { NextResponse } from "next/server";
import { listLabTemplates } from "@/services/sandbox/templates";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get("domain") ?? undefined;

  const templates = listLabTemplates(domain);

  const result = templates.map((t) => ({
    id: t.id,
    name: t.name,
    domain: t.domain,
    difficulty: t.difficulty,
    estimated_minutes: t.estimated_minutes,
    description: t.description,
    objectives: t.objectives.length,
    total_xp: t.total_xp,
  }));

  return NextResponse.json(result);
}
