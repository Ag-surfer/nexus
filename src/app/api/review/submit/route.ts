import { NextResponse } from "next/server";
import { getReviewItemById, updateReviewItem, recordReviewActivity } from "@/services/db/queries/reviews";
import { getEarnedAchievementIds, recordAchievement } from "@/services/db/queries/achievements";
import { getTotalReviewsCompleted } from "@/services/db/queries/reviews";
import { addXP, getProgress, updateStreak, recordDailyActivity } from "@/services/db/queries/progress";
import { getNoteCount } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";
import { checkAchievements, type AchievementContext } from "@/services/gamification/achievements";
import { calculateSM2 } from "@/services/gamification/spaced-repetition";
import { getLevel } from "@/services/gamification/levels";
import { XP_VALUES } from "@/lib/constants";
import { notifyAchievementUnlocked } from "@/services/notifications/notify";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemId, quality } = body as { itemId: string; quality: number };

    if (!itemId || quality === undefined || quality < 0 || quality > 5) {
      return NextResponse.json({ error: "Invalid itemId or quality (0-5)" }, { status: 400 });
    }

    const item = getReviewItemById(itemId);
    if (!item) {
      return NextResponse.json({ error: "Review item not found" }, { status: 404 });
    }

    // Calculate new SM-2 state
    const sm2Update = calculateSM2(
      {
        easinessFactor: item.easinessFactor,
        interval: item.interval,
        repetitions: item.repetitions,
      },
      quality,
    );

    updateReviewItem(itemId, sm2Update);

    const today = new Date().toISOString().slice(0, 10);
    let xpEarned = 0;

    // Award XP for successful recall (quality >= 3)
    if (quality >= 3) {
      xpEarned = XP_VALUES.review_completed;
      addXP(xpEarned);
      updateStreak(today);
      recordDailyActivity({ date: today, xpEarned });
    }

    recordReviewActivity(today);

    // Check achievements
    const earnedIds = getEarnedAchievementIds();
    const updated = getProgress();
    const levelInfo = getLevel(updated.totalXp);
    const activePaths = getActivePaths();
    const totalReviews = getTotalReviewsCompleted();

    const ctx: AchievementContext = {
      totalLessonsCompleted: updated.totalLessonsCompleted,
      totalLabsCompleted: updated.totalLabsCompleted,
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      totalXp: updated.totalXp,
      level: levelInfo.level,
      noteCount: getNoteCount(),
      domains: {},
      perfectQuizzes: 0,
      totalPaths: activePaths.length,
      completedPaths: activePaths.filter((p) => p.status === "completed").length,
      totalReviews,
    };

    const newAchievements = checkAchievements(ctx, earnedIds);
    for (const ach of newAchievements) {
      recordAchievement({ id: ach.id, type: ach.type, title: ach.title, description: ach.description, icon: ach.icon, rarity: ach.rarity });
      notifyAchievementUnlocked(ach.title, ach.rarity);
    }

    return NextResponse.json({
      updated: sm2Update,
      xpEarned,
      newAchievements: newAchievements.map((a) => ({ id: a.id, title: a.title, icon: a.icon, rarity: a.rarity })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
