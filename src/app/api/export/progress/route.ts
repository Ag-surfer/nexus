import { NextResponse } from "next/server";
import { getProgress } from "@/services/db/queries/progress";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";
import { getEarnedAchievements } from "@/services/db/queries/achievements";
import { getTotalReviewsCompleted, getReviewStats } from "@/services/db/queries/reviews";
import { getLevel } from "@/services/gamification/levels";

/**
 * GET /api/export/progress
 * Downloads a comprehensive progress report as JSON.
 */
export async function GET() {
  try {
    const progress = getProgress();
    const levelInfo = getLevel(progress.totalXp);
    const paths = getActivePaths();
    const achievements = getEarnedAchievements();
    const reviewStats = getReviewStats();
    const totalReviews = getTotalReviewsCompleted();

    const pathDetails = paths.map((path) => {
      const lessons = getLessonsByPath(path.id);
      const completed = lessons.filter((l) => l.status === "completed").length;
      return {
        title: path.title,
        domain: path.domain,
        status: path.status,
        lessonsCompleted: completed,
        totalLessons: lessons.length,
        progress: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
      };
    });

    const report = {
      exportedAt: new Date().toISOString(),
      version: "1.0.0",
      profile: {
        level: levelInfo.level,
        title: levelInfo.title,
        totalXp: progress.totalXp,
        currentStreak: progress.currentStreak,
        longestStreak: progress.longestStreak,
        totalLessonsCompleted: progress.totalLessonsCompleted,
        totalLabsCompleted: progress.totalLabsCompleted,
        totalHours: progress.totalHours,
        totalReviews,
      },
      paths: pathDetails,
      achievements: achievements.map((a) => ({
        title: a.title,
        description: a.description,
        rarity: a.rarity,
        earnedAt: a.earnedAt,
      })),
      reviewStats,
    };

    return new NextResponse(JSON.stringify(report, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="nexus-progress-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
