import { NextResponse } from "next/server";
import { getProgress } from "@/services/db/queries/progress";
import { getLevel } from "@/services/gamification/levels";
import { getEarnedAchievements } from "@/services/db/queries/achievements";
import { getActivePaths } from "@/services/db/queries/paths";
import { getTotalReviewsCompleted } from "@/services/db/queries/reviews";
import { DOMAIN_COLORS } from "@/lib/constants";

export async function GET() {
  const progress = getProgress();
  const levelInfo = getLevel(progress.totalXp);
  const achievements = getEarnedAchievements();
  const paths = getActivePaths();
  const totalReviews = getTotalReviewsCompleted();

  // Aggregate domain path counts
  const domainMap: Record<string, number> = {};
  for (const path of paths) {
    domainMap[path.domain] = (domainMap[path.domain] ?? 0) + 1;
  }

  const domains = Object.entries(domainMap).map(([name, pathCount]) => {
    const key = name as keyof typeof DOMAIN_COLORS;
    const meta = DOMAIN_COLORS[key];
    return {
      name,
      emoji: meta?.emoji ?? "🌿",
      pathCount,
    };
  });

  return NextResponse.json({
    level: levelInfo.level,
    title: levelInfo.title,
    totalXp: progress.totalXp,
    currentStreak: progress.currentStreak,
    longestStreak: progress.longestStreak,
    totalLessons: progress.totalLessonsCompleted,
    totalLabs: progress.totalLabsCompleted,
    totalHours: progress.totalHours,
    totalReviews,
    achievementCount: achievements.length,
    domains,
    generatedAt: new Date().toISOString(),
  });
}
