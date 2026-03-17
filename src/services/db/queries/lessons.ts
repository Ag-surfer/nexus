import { eq, and } from "drizzle-orm";
import { db } from "../index";
import { lessons, type Lesson } from "../schema";

export function getLessonsByPath(pathId: string): Lesson[] {
  return db
    .select()
    .from(lessons)
    .where(eq(lessons.pathId, pathId))
    .orderBy(lessons.order)
    .all();
}

export function getCurrentLesson(pathId: string): Lesson | null {
  const available = db
    .select()
    .from(lessons)
    .where(and(eq(lessons.pathId, pathId), eq(lessons.status, "available")))
    .orderBy(lessons.order)
    .get();

  if (available) return available;

  return (
    db
      .select()
      .from(lessons)
      .where(and(eq(lessons.pathId, pathId), eq(lessons.status, "in_progress")))
      .orderBy(lessons.order)
      .get() ?? null
  );
}

export function updateLessonStatus(lessonId: string, status: string): void {
  const updates: Record<string, unknown> = { status };
  if (status === "in_progress") {
    updates.startedAt = new Date().toISOString();
  } else if (status === "completed") {
    updates.completedAt = new Date().toISOString();
  }
  db.update(lessons).set(updates).where(eq(lessons.id, lessonId)).run();
}

export function completeLesson(lessonId: string, masteryScore: number): Lesson {
  db.update(lessons)
    .set({
      status: "completed",
      masteryScore,
      completedAt: new Date().toISOString(),
    })
    .where(eq(lessons.id, lessonId))
    .run();

  return db.select().from(lessons).where(eq(lessons.id, lessonId)).get()!;
}
