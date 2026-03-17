import { NextResponse } from "next/server";
import { getProgress } from "@/services/db/queries/progress";
import { getLevel } from "@/services/gamification/levels";
import { getActivePaths } from "@/services/db/queries/paths";
import { getEarnedAchievementIds } from "@/services/db/queries/achievements";

export async function GET() {
  const progress = getProgress();
  const levelInfo = getLevel(progress.totalXp);
  const paths = getActivePaths();
  const achievements = getEarnedAchievementIds();

  return NextResponse.json({
    level: levelInfo.level,
    title: levelInfo.title,
    totalXp: progress.totalXp,
    nextLevelXP: levelInfo.nextLevelXP,
    progress: levelInfo.progress,
    currentStreak: progress.currentStreak,
    activePaths: paths.length,
    achievements: achievements.length,
  });
}
