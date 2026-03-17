import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/services/db";
import { notes, lessons, learningPaths, achievements, grokpediaArticles } from "@/services/db/schema";

interface SearchResult {
  type: "note" | "lesson" | "path" | "achievement" | "grokpedia";
  id: string;
  title: string;
  subtitle: string;
  domain?: string;
  href: string;
  icon: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const pattern = `%${query}%`;
  const results: SearchResult[] = [];

  // Search notes
  const matchedNotes = db
    .select({ id: notes.id, title: notes.title, domain: notes.domain, type: notes.type })
    .from(notes)
    .where(sql`${notes.title} LIKE ${pattern} OR ${notes.content} LIKE ${pattern}`)
    .limit(5)
    .all();

  for (const n of matchedNotes) {
    results.push({
      type: "note",
      id: n.id,
      title: n.title,
      subtitle: n.type === "diagram" ? "Diagram" : "Note",
      domain: n.domain ?? undefined,
      href: "/notes",
      icon: "file-text",
    });
  }

  // Search lessons
  const matchedLessons = db
    .select({ id: lessons.id, title: lessons.title, pathId: lessons.pathId, type: lessons.type })
    .from(lessons)
    .where(sql`${lessons.title} LIKE ${pattern}`)
    .limit(5)
    .all();

  for (const l of matchedLessons) {
    results.push({
      type: "lesson",
      id: l.id,
      title: l.title,
      subtitle: l.type.charAt(0).toUpperCase() + l.type.slice(1),
      href: `/learn/${l.pathId}`,
      icon: "book-open",
    });
  }

  // Search paths
  const matchedPaths = db
    .select({ id: learningPaths.id, title: learningPaths.title, domain: learningPaths.domain })
    .from(learningPaths)
    .where(sql`${learningPaths.title} LIKE ${pattern}`)
    .limit(3)
    .all();

  for (const p of matchedPaths) {
    results.push({
      type: "path",
      id: p.id,
      title: p.title,
      subtitle: "Learning Path",
      domain: p.domain,
      href: `/learn/${p.id}`,
      icon: "graduation-cap",
    });
  }

  // Search achievements
  const matchedAchievements = db
    .select({ id: achievements.id, title: achievements.title, description: achievements.description })
    .from(achievements)
    .where(sql`${achievements.title} LIKE ${pattern} OR ${achievements.description} LIKE ${pattern}`)
    .limit(3)
    .all();

  for (const a of matchedAchievements) {
    results.push({
      type: "achievement",
      id: a.id,
      title: a.title,
      subtitle: a.description,
      href: "/achievements",
      icon: "trophy",
    });
  }

  // Search grokpedia articles
  try {
    const matchedArticles = db
      .select({ id: grokpediaArticles.id, slug: grokpediaArticles.slug, title: grokpediaArticles.title, summary: grokpediaArticles.summary, domain: grokpediaArticles.domain })
      .from(grokpediaArticles)
      .where(sql`${grokpediaArticles.title} LIKE ${pattern} OR ${grokpediaArticles.summary} LIKE ${pattern}`)
      .limit(4)
      .all();

    for (const a of matchedArticles) {
      results.push({
        type: "grokpedia",
        id: a.id,
        title: a.title,
        subtitle: a.summary.slice(0, 80) + (a.summary.length > 80 ? "…" : ""),
        domain: a.domain ?? undefined,
        href: `/grokpedia/${a.slug}`,
        icon: "telescope",
      });
    }
  } catch {
    // grokpedia table may not exist in older DBs — skip silently
  }

  return NextResponse.json({ results, query });
}
