import { eq, sql, and, gte, lte } from "drizzle-orm";
import { db } from "../index";
import { progress, dailyActivity, type Progress, type DailyActivity, type NewDailyActivity } from "../schema";
import { getLevel } from "../../gamification/levels";

const DEFAULT_ID = "default";

export function getProgress(): Progress {
  const existing = db.select().from(progress).where(eq(progress.id, DEFAULT_ID)).get();
  if (existing) return existing;

  db.insert(progress)
    .values({
      id: DEFAULT_ID,
      totalXp: 0,
      currentLevel: 1,
      currentStreak: 0,
      longestStreak: 0,
      totalLessonsCompleted: 0,
      totalLabsCompleted: 0,
      totalHours: 0,
    })
    .run();

  return db.select().from(progress).where(eq(progress.id, DEFAULT_ID)).get()!;
}

export function addXP(amount: number): Progress {
  const current = getProgress();
  const newTotalXp = current.totalXp + amount;
  const levelInfo = getLevel(newTotalXp);

  db.update(progress)
    .set({ totalXp: newTotalXp, currentLevel: levelInfo.level })
    .where(eq(progress.id, DEFAULT_ID))
    .run();

  return db.select().from(progress).where(eq(progress.id, DEFAULT_ID)).get()!;
}

export function updateStreak(today: string): { current: number; longest: number; reset: boolean; froze: boolean } {
  const current = getProgress();
  const last = current.lastActiveDate;

  let newStreak = current.currentStreak;
  let reset = false;
  let froze = false;

  if (!last || last === today) {
    newStreak = Math.max(newStreak, 1);
  } else {
    const lastDate = new Date(last);
    const todayDate = new Date(today);
    const diffMs = todayDate.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      newStreak = current.currentStreak + 1;
    } else if (diffDays > 1 && current.streakFreezes > 0) {
      // Auto-consume one streak freeze instead of resetting
      froze = true;
      db.update(progress)
        .set({
          streakFreezes: current.streakFreezes - 1,
          streakFreezeUsedDate: today,
        })
        .where(eq(progress.id, DEFAULT_ID))
        .run();
      // Streak count stays the same; we just keep it alive
      newStreak = current.currentStreak;
    } else {
      newStreak = 1;
      reset = true;
    }
  }

  const longest = Math.max(current.longestStreak, newStreak);

  db.update(progress)
    .set({ currentStreak: newStreak, longestStreak: longest, lastActiveDate: today })
    .where(eq(progress.id, DEFAULT_ID))
    .run();

  return { current: newStreak, longest, reset, froze };
}

export function getDailyActivity(date: string): DailyActivity | null {
  return db.select().from(dailyActivity).where(eq(dailyActivity.date, date)).get() ?? null;
}

export function recordDailyActivity(data: NewDailyActivity): void {
  db.insert(dailyActivity)
    .values(data)
    .onConflictDoUpdate({
      target: dailyActivity.date,
      set: {
        xpEarned: sql`${dailyActivity.xpEarned} + ${data.xpEarned ?? 0}`,
        lessonsCompleted: sql`${dailyActivity.lessonsCompleted} + ${data.lessonsCompleted ?? 0}`,
        labsCompleted: sql`${dailyActivity.labsCompleted} + ${data.labsCompleted ?? 0}`,
        minutesActive: sql`${dailyActivity.minutesActive} + ${data.minutesActive ?? 0}`,
      },
    })
    .run();
}

export function getDailyActivityRange(startDate: string, endDate: string): DailyActivity[] {
  return db
    .select()
    .from(dailyActivity)
    .where(and(gte(dailyActivity.date, startDate), lte(dailyActivity.date, endDate)))
    .orderBy(dailyActivity.date)
    .all();
}

/** Update the user's daily XP goal target. */
export function setDailyGoal(xp: number): void {
  getProgress(); // ensure row exists
  db.update(progress)
    .set({ dailyGoalXp: xp })
    .where(eq(progress.id, DEFAULT_ID))
    .run();
}

/** Return the number of streak freezes the user currently owns. */
export function getStreakFreezeCount(): number {
  const p = getProgress();
  return p.streakFreezes;
}

/**
 * Purchase one streak freeze for STREAK_FREEZE_COST XP.
 * Returns { success: false } when the user lacks sufficient XP.
 */
export function buyStreakFreeze(): { success: boolean; freezes: number } {
  const COST = 500; // mirrors STREAK_FREEZE_COST in goals.ts
  const current = getProgress();

  if (current.totalXp < COST) {
    return { success: false, freezes: current.streakFreezes };
  }

  const newXp = current.totalXp - COST;
  const newFreezes = current.streakFreezes + 1;

  db.update(progress)
    .set({ totalXp: newXp, streakFreezes: newFreezes })
    .where(eq(progress.id, DEFAULT_ID))
    .run();

  return { success: true, freezes: newFreezes };
}
