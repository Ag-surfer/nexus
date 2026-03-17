import type { Metadata } from "next";
import { getProgress, getDailyActivityRange } from "@/services/db/queries/progress";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";
import { getEarnedAchievements } from "@/services/db/queries/achievements";
import { getTotalReviewsCompleted } from "@/services/db/queries/reviews";
import { getLevel } from "@/services/gamification/levels";
import { LevelCard } from "@/components/progress/level-card";
import { StreakCalendar } from "@/components/progress/streak-calendar";
import { DomainBreakdown } from "@/components/progress/domain-breakdown";
import { XPSparkline } from "@/components/progress/xp-sparkline";
import { StudyStats } from "@/components/progress/study-stats";
import { StatsCard } from "@/components/progress/stats-card";
import { ShareButton } from "@/components/progress/share-button";
import { DOMAIN_COLORS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Your Journey — NEXUS",
  description: "Track your learning progress",
};

export default function ProgressPage() {
  const progress = getProgress();
  const levelInfo = getLevel(progress.totalXp);
  const achievements = getEarnedAchievements();
  const paths = getActivePaths();
  const totalReviews = getTotalReviewsCompleted();

  // Last 30 days of activity
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  const dailyActivity = getDailyActivityRange(
    start.toISOString().slice(0, 10),
    end.toISOString().slice(0, 10),
  );

  // Domain breakdown
  const domainData: Record<string, { completed: number; total: number; paths: number }> = {};
  for (const path of paths) {
    const lessons = getLessonsByPath(path.id);
    const completed = lessons.filter((l) => l.status === "completed").length;
    const domain = path.domain;
    if (!domainData[domain]) domainData[domain] = { completed: 0, total: 0, paths: 0 };
    domainData[domain].completed += completed;
    domainData[domain].total += lessons.length;
    domainData[domain].paths += 1;
  }

  const domains = Object.entries(domainData).map(([domain, data]) => ({
    domain,
    ...data,
  }));

  // Last 14 days XP for sparkline
  const spark14 = new Date();
  spark14.setDate(spark14.getDate() - 14);
  const xpData = getDailyActivityRange(
    spark14.toISOString().slice(0, 10),
    end.toISOString().slice(0, 10),
  );

  // Average mastery
  let totalMastery = 0;
  let masteryCount = 0;
  for (const path of paths) {
    for (const lesson of getLessonsByPath(path.id)) {
      if (lesson.masteryScore != null) {
        totalMastery += lesson.masteryScore;
        masteryCount++;
      }
    }
  }
  const avgMastery = masteryCount > 0 ? Math.round(totalMastery / masteryCount) : 0;

  // Domain aggregation for stats card
  const domainPathCounts: Record<string, number> = {};
  for (const path of paths) {
    domainPathCounts[path.domain] = (domainPathCounts[path.domain] ?? 0) + 1;
  }
  const cardDomains = Object.entries(domainPathCounts).map(([name, pathCount]) => {
    const key = name as keyof typeof DOMAIN_COLORS;
    const meta = DOMAIN_COLORS[key];
    return { name, emoji: meta?.emoji ?? "🌿", pathCount };
  });

  // Generate insight text
  const totalXpLast14 = xpData.reduce((s, d) => s + d.xpEarned, 0);
  const activeDays = xpData.filter((d) => d.xpEarned > 0).length;
  const avgXpPerDay = activeDays > 0 ? Math.round(totalXpLast14 / activeDays) : 0;
  const daysToNextLevel = avgXpPerDay > 0 ? Math.ceil((levelInfo.nextLevelXP - levelInfo.currentXP) / avgXpPerDay) : 0;
  const insightText = avgXpPerDay > 0
    ? `You're averaging ${avgXpPerDay} XP/day — at this pace, you'll hit Level ${levelInfo.level + 1} in ${daysToNextLevel} days.`
    : "Start a lesson to begin tracking your progress.";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-garden-text">Progress</h1>
        <p className="text-sm text-garden-text-muted mt-1">Your growth journey</p>
      </div>

      {/* Insight banner */}
      <div className="rounded-xl bg-garden-gold/5 border border-garden-gold/15 px-4 py-3 flex items-center gap-3">
        <span className="text-lg">🌱</span>
        <p className="text-sm text-garden-text-muted">{insightText}</p>
      </div>

      <LevelCard levelInfo={levelInfo} totalXp={progress.totalXp} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StreakCalendar
          dailyActivity={dailyActivity}
          currentStreak={progress.currentStreak}
          longestStreak={progress.longestStreak}
        />
        <XPSparkline data={xpData} />
      </div>

      <DomainBreakdown domains={domains} />

      <StudyStats
        totalHours={progress.totalHours}
        avgMastery={avgMastery}
        lessonsCompleted={progress.totalLessonsCompleted}
        achievementCount={achievements.length}
      />

      {/* Shareable Stats Card section */}
      <div className="space-y-4 pt-2">
        <div>
          <h2 className="font-serif text-base font-semibold text-garden-text">Your Stats Card</h2>
          <p className="text-xs text-garden-text-muted mt-0.5">
            A snapshot of your journey — screenshot or share it anywhere.
          </p>
        </div>

        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-start">
          <StatsCard
            level={levelInfo.level}
            title={levelInfo.title}
            totalXp={progress.totalXp}
            currentStreak={progress.currentStreak}
            longestStreak={progress.longestStreak}
            totalLessons={progress.totalLessonsCompleted}
            totalLabs={progress.totalLabsCompleted}
            totalHours={progress.totalHours}
            totalReviews={totalReviews}
            achievementCount={achievements.length}
            domains={cardDomains}
          />
          <div className="pt-2">
            <ShareButton
              level={levelInfo.level}
              title={levelInfo.title}
              totalXp={progress.totalXp}
              currentStreak={progress.currentStreak}
              longestStreak={progress.longestStreak}
              totalLessons={progress.totalLessonsCompleted}
              totalLabs={progress.totalLabsCompleted}
              totalHours={progress.totalHours}
              totalReviews={totalReviews}
              achievementCount={achievements.length}
              domains={cardDomains}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
