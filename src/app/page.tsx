import type { Metadata } from "next";
import { getProgress, getDailyActivity } from "@/services/db/queries/progress";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";
import { getRecentActivity } from "@/services/db/queries/activity";
import { getEarnedAchievements } from "@/services/db/queries/achievements";
import { getReviewStats } from "@/services/db/queries/reviews";
import { getLevel } from "@/services/gamification/levels";
import { calculateGardenState } from "@/services/garden/calculator";
import { getStageForGrowth } from "@/services/garden/species";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { AchievementCard } from "@/components/dashboard/achievement-card";
import { ActivePaths } from "@/components/dashboard/active-paths";
import GardenPreview from "@/components/dashboard/garden-preview";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { ReviewStatsWidget } from "@/components/review/review-stats-widget";
import { DailyQuests } from "@/components/dashboard/daily-quests";
import HeroSection from "@/components/dashboard/hero-section";
import OnboardingFlow from "@/components/onboarding/onboarding-flow";
import { ActiveLabsWidget } from "@/components/lab/active-labs-widget";

export const metadata: Metadata = {
  title: "Dashboard — NEXUS",
  description: "Your learning command center",
};

export default function DashboardPage() {
  const progress = getProgress();
  const levelInfo = getLevel(progress.totalXp);
  const activePaths = getActivePaths();
  const recentActivity = getRecentActivity(10);
  const achievements = getEarnedAchievements().slice(0, 3);

  const pathsWithProgress = activePaths.map((path) => {
    const lessons = getLessonsByPath(path.id);
    const completed = lessons.filter((l) => l.status === "completed").length;
    return {
      id: path.id,
      title: path.title,
      domain: path.domain,
      lessonsCompleted: completed,
      totalLessons: lessons.length,
      status: path.status,
    };
  });

  const gardenState = calculateGardenState();
  const gardenPlants = gardenState.plants.map((p) => {
    const stage = getStageForGrowth(p.species, p.plant.growthStage);
    return {
      pathId: p.pathId,
      pathTitle: p.pathTitle,
      domain: p.domain,
      emoji: p.species.emoji,
      growthStage: p.plant.growthStage,
      stageLabel: stage.label,
      vibrancy: p.plant.vibrancy,
      position: p.position,
    };
  });

  const reviewStats = getReviewStats();
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayActivity = getDailyActivity(todayStr);
  const todayXP = todayActivity?.xpEarned ?? 0;

  const isFirstVisit = progress.totalXp === 0 && activePaths.length === 0;

  if (isFirstVisit) {
    return <OnboardingFlow onComplete={() => {}} />;
  }

  return (
    <div className="space-y-8">
      {/* Hero — level ring + streak + quick stats */}
      <HeroSection
        level={levelInfo.level}
        title={levelInfo.title}
        currentXP={levelInfo.currentXP}
        nextLevelXP={levelInfo.nextLevelXP}
        progress={levelInfo.progress}
        currentStreak={progress.currentStreak}
        longestStreak={progress.longestStreak}
        totalLessons={progress.totalLessonsCompleted}
        totalLabs={progress.totalLabsCompleted}
        totalHours={progress.totalHours}
        dailyGoalXp={progress.dailyGoalXp}
        todayXp={todayXP}
        streakFreezes={progress.streakFreezes}
      />

      {/* Quick actions */}
      <QuickActions firstPathId={pathsWithProgress[0]?.id ?? null} dueCount={reviewStats.dueToday} />

      {/* Active lab sessions — polls /api/labs/active every 30s */}
      <ActiveLabsWidget />

      {/* Review stats widget */}
      {reviewStats.dueToday > 0 && (
        <ReviewStatsWidget dueToday={reviewStats.dueToday} reviewedToday={reviewStats.reviewedToday} />
      )}

      {/* Decorative separator */}
      <div className="section-separator" />

      {/* Main two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left column: quests + paths + activity */}
        <div className="space-y-8">
          <DailyQuests />
          <ActivePaths paths={pathsWithProgress} />
          <ActivityFeed activities={recentActivity} />
        </div>

        {/* Right column: garden + achievements */}
        <div className="space-y-8">
          <GardenPreview
            plants={gardenPlants}
            sky={gardenState.sky}
            totalGrowth={gardenState.totalGrowth}
            plantCount={gardenState.plantCount}
          />

          {achievements.length > 0 && (
            <div>
              <h2 className="font-serif text-lg font-semibold text-garden-text mb-4">
                Recent Achievements
              </h2>
              <div className="space-y-3">
                {achievements.map((a, i) => (
                  <AchievementCard key={a.id} achievement={a} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
