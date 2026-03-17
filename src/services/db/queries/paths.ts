import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { learningPaths, lessons, type LearningPath, type Lesson, type NewLearningPath } from "../schema";

export function getActivePaths(): LearningPath[] {
  return db.select().from(learningPaths).where(eq(learningPaths.status, "active")).all();
}

export function getPathWithLessons(pathId: string): { path: LearningPath; lessons: Lesson[] } | null {
  const path = db.select().from(learningPaths).where(eq(learningPaths.id, pathId)).get();
  if (!path) return null;

  const pathLessons = db
    .select()
    .from(lessons)
    .where(eq(lessons.pathId, pathId))
    .orderBy(lessons.order)
    .all();

  return { path, lessons: pathLessons };
}

export function createPath(data: NewLearningPath): LearningPath {
  const id = data.id ?? uuid();
  db.insert(learningPaths).values({ ...data, id }).run();
  return db.select().from(learningPaths).where(eq(learningPaths.id, id)).get()!;
}

export function updatePathStatus(pathId: string, status: string): void {
  const updates: Record<string, unknown> = { status };
  if (status === "completed") {
    updates.completedAt = new Date().toISOString();
  }
  db.update(learningPaths).set(updates).where(eq(learningPaths.id, pathId)).run();
}
