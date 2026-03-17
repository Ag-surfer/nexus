import { eq, lte, sql, and } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { reviewItems, dailyActivity, type NewReviewItem } from "../schema";

export function getDueReviews(limit = 20) {
  const today = new Date().toISOString().slice(0, 10);
  return db
    .select()
    .from(reviewItems)
    .where(and(lte(reviewItems.nextReviewDate, today), eq(reviewItems.status, "due")))
    .orderBy(reviewItems.nextReviewDate)
    .limit(limit)
    .all();
}

export function createReviewItems(items: Omit<NewReviewItem, "id" | "createdAt">[]) {
  if (items.length === 0) return [];

  const rows = items.map((item) => ({
    ...item,
    id: uuid(),
  }));

  db.insert(reviewItems).values(rows).run();
  return rows;
}

export function getReviewItemById(id: string) {
  return db.select().from(reviewItems).where(eq(reviewItems.id, id)).get();
}

export function updateReviewItem(
  id: string,
  update: {
    easinessFactor: number;
    interval: number;
    repetitions: number;
    nextReviewDate: string;
  },
) {
  const now = new Date().toISOString();
  db.update(reviewItems)
    .set({
      easinessFactor: update.easinessFactor,
      interval: update.interval,
      repetitions: update.repetitions,
      nextReviewDate: update.nextReviewDate,
      lastReviewedAt: now,
      timesReviewed: sql`${reviewItems.timesReviewed} + 1`,
    })
    .where(eq(reviewItems.id, id))
    .run();
}

export function updateReviewStatus(id: string, status: "due" | "suspended") {
  db.update(reviewItems)
    .set({ status })
    .where(eq(reviewItems.id, id))
    .run();
}

export function getReviewStats() {
  const today = new Date().toISOString().slice(0, 10);

  const dueToday = db
    .select({ count: sql<number>`count(*)` })
    .from(reviewItems)
    .where(and(lte(reviewItems.nextReviewDate, today), eq(reviewItems.status, "due")))
    .get()?.count ?? 0;

  const todayActivity = db
    .select({ reviewsCompleted: dailyActivity.reviewsCompleted })
    .from(dailyActivity)
    .where(eq(dailyActivity.date, today))
    .get();

  const reviewedToday = todayActivity?.reviewsCompleted ?? 0;

  const totalItems = db
    .select({ count: sql<number>`count(*)` })
    .from(reviewItems)
    .get()?.count ?? 0;

  return { dueToday, reviewedToday, totalItems };
}

export function getTotalReviewsCompleted(): number {
  const result = db
    .select({ total: sql<number>`sum(${reviewItems.timesReviewed})` })
    .from(reviewItems)
    .get();
  return result?.total ?? 0;
}

export function recordReviewActivity(date: string) {
  db.insert(dailyActivity)
    .values({ date, reviewsCompleted: 1 })
    .onConflictDoUpdate({
      target: dailyActivity.date,
      set: {
        reviewsCompleted: sql`${dailyActivity.reviewsCompleted} + 1`,
      },
    })
    .run();
}
