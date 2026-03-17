import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/services/db";
import { lessons, learningPaths } from "@/services/db/schema";
import { createReviewItems } from "@/services/db/queries/reviews";
import { invokeAgent } from "@/agents/router";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { lessonId, pathId } = body as { lessonId: string; pathId: string };

    if (!lessonId || !pathId) {
      return NextResponse.json({ error: "lessonId and pathId required" }, { status: 400 });
    }

    const lesson = db.select().from(lessons).where(eq(lessons.id, lessonId)).get();
    const path = db.select().from(learningPaths).where(eq(learningPaths.id, pathId)).get();
    if (!lesson || !path) {
      return NextResponse.json({ error: "Lesson or path not found" }, { status: 404 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const objectives = (lesson.objectives as string[]) ?? [];

    try {
      // Try MINERVA-generated cards
      const result = await invokeAgent({
        action: "generate_review",
        payload: { lessonId, pathId, topic: lesson.title, objectives, domain: path.domain },
      });

      const cards = result.data as { cards: { question: string; answer: string; hint?: string }[] };
      if (cards?.cards?.length > 0) {
        const items = createReviewItems(
          cards.cards.map((c) => ({
            lessonId,
            pathId,
            domain: path.domain,
            topic: lesson.title,
            question: c.question,
            answer: c.answer,
            hint: c.hint ?? null,
            nextReviewDate: today,
          })),
        );
        return NextResponse.json({ items, source: "minerva" });
      }
    } catch {
      // Fall through to deterministic
    }

    // Deterministic fallback: create cards from objectives
    const fallbackCards = objectives.slice(0, 5).map((obj) => ({
      lessonId,
      pathId,
      domain: path.domain,
      topic: lesson.title,
      question: `What does it mean to: ${obj.toLowerCase()}?`,
      answer: `Key concept from "${lesson.title}": ${obj}`,
      hint: `Think about what you learned in "${lesson.title}"`,
      nextReviewDate: today,
    }));

    const items = createReviewItems(fallbackCards);
    return NextResponse.json({ items, source: "deterministic" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
