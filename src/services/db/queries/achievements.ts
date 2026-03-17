import { desc, eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { achievements, type Achievement, type NewAchievement } from "../schema";

export function getEarnedAchievements(): Achievement[] {
  return db
    .select()
    .from(achievements)
    .orderBy(desc(achievements.earnedAt))
    .all();
}

export function recordAchievement(data: NewAchievement): Achievement {
  const id = data.id ?? uuid();
  db.insert(achievements).values({ ...data, id }).run();
  return db.select().from(achievements).where(eq(achievements.id, id)).get()!;
}

export function getEarnedAchievementIds(): string[] {
  return db
    .select({ id: achievements.id })
    .from(achievements)
    .all()
    .map((row) => row.id);
}
