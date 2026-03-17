/**
 * Seed review items for completed lessons.
 * Deterministic — no MINERVA calls.
 * Creates 3-5 flashcards per completed lesson from objectives.
 */

import { db } from "./index";
import { lessons, learningPaths, reviewItems } from "./schema";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";

export function seedReviews(today: Date) {
  // Clear existing review items
  db.delete(reviewItems).run();

  const completedLessons = db
    .select()
    .from(lessons)
    .where(eq(lessons.status, "completed"))
    .all();

  let totalCards = 0;

  for (const lesson of completedLessons) {
    const path = db
      .select()
      .from(learningPaths)
      .where(eq(learningPaths.id, lesson.pathId))
      .get();

    if (!path) continue;

    const objectives = (lesson.objectives as string[]) ?? [];
    if (objectives.length === 0) continue;

    const cards = objectives.slice(0, 5).map((obj, i) => {
      // Spread review dates across last 7 days so some are due today
      const daysOffset = (i % 7) - 3; // ranges from -3 to 3
      const reviewDate = new Date(today);
      reviewDate.setDate(reviewDate.getDate() + daysOffset);
      const nextReviewDate = reviewDate.toISOString().slice(0, 10);

      // Vary SM-2 state to simulate prior reviews
      const hasBeenReviewed = daysOffset < 0;
      const easinessFactor = hasBeenReviewed ? 250 + (i * 10) : 250;
      const interval = hasBeenReviewed ? Math.abs(daysOffset) + 1 : 0;
      const repetitions = hasBeenReviewed ? 1 + (i % 3) : 0;
      const timesReviewed = hasBeenReviewed ? 1 + (i % 2) : 0;

      return {
        id: uuid(),
        lessonId: lesson.id,
        pathId: lesson.pathId,
        domain: path.domain,
        topic: lesson.title,
        questionType: "flashcard",
        question: `What does it mean to: ${obj.toLowerCase()}?`,
        answer: `Key concept from "${lesson.title}": ${obj}. This is a foundational idea covered in this lesson.`,
        hint: `Think about what you learned in "${lesson.title}"`,
        easinessFactor,
        interval,
        repetitions,
        nextReviewDate,
        lastReviewedAt: hasBeenReviewed ? new Date(today.getTime() - 86400000 * Math.abs(daysOffset)).toISOString() : null,
        status: "due",
        timesReviewed,
      };
    });

    if (cards.length > 0) {
      db.insert(reviewItems).values(cards).run();
      totalCards += cards.length;
    }
  }

  return totalCards;
}
