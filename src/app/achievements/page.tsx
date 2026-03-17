import type { Metadata } from "next";
import { getEarnedAchievements } from "@/services/db/queries/achievements";
import { getProgress } from "@/services/db/queries/progress";
import { getNoteCount } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";
import { getTotalReviewsCompleted } from "@/services/db/queries/reviews";
import { getLevel } from "@/services/gamification/levels";
import { ACHIEVEMENT_DEFS, type AchievementContext } from "@/services/gamification/achievements";
import { AchievementGrid } from "@/components/achievements/achievement-grid";

export const metadata: Metadata = {
  title: "Achievements — NEXUS",
  description: "Your trophy garden",
};

/**
 * Maps achievement IDs to a function that computes progress (0-100)
 * based on the current AchievementContext values and the known thresholds.
 */
const PROGRESS_CALCULATORS: Record<string, (ctx: AchievementContext) => number> = {
  // Milestones
  first_lesson: (c) => Math.min(c.totalLessonsCompleted, 1) * 100,
  first_lab: (c) => Math.min(c.totalLabsCompleted, 1) * 100,
  first_quiz: (c) => Math.min(c.totalLessonsCompleted, 1) * 100,
  first_note: (c) => Math.min(c.noteCount, 1) * 100,

  // Streaks
  streak_3: (c) => (c.currentStreak / 3) * 100,
  streak_7: (c) => (c.currentStreak / 7) * 100,
  streak_14: (c) => (c.currentStreak / 14) * 100,
  streak_30: (c) => (c.currentStreak / 30) * 100,
  streak_100: (c) => (c.currentStreak / 100) * 100,

  // Volume
  ten_notes: (c) => (c.noteCount / 10) * 100,
  fifty_lessons: (c) => (c.totalLessonsCompleted / 50) * 100,
  twenty_labs: (c) => (c.totalLabsCompleted / 20) * 100,

  // Mastery
  perfect_quiz: (c) => Math.min(c.perfectQuizzes, 1) * 100,
  three_perfect: (c) => (c.perfectQuizzes / 3) * 100,
  domain_complete: (c) => {
    const domainValues = Object.values(c.domains);
    return domainValues.some((d) => d.completed) ? 100 : 0;
  },

  // Levels
  level_5: (c) => (c.level / 5) * 100,
  level_10: (c) => (c.level / 10) * 100,
  level_20: (c) => (c.level / 20) * 100,
  level_35: (c) => (c.level / 35) * 100,
  level_50: (c) => (c.level / 50) * 100,

  // Reviews
  first_review: (c) => Math.min(c.totalReviews, 1) * 100,
  review_streak_7: (c) => {
    const streakPart = Math.min(c.currentStreak / 7, 1);
    const reviewPart = Math.min(c.totalReviews / 7, 1);
    return ((streakPart + reviewPart) / 2) * 100;
  },
  review_master_100: (c) => (c.totalReviews / 100) * 100,

  // Special
  cross_domain: (c) => {
    const completed = Object.values(c.domains).filter((d) => d.completed).length;
    return (completed / 2) * 100;
  },
  speed_learner: (c) => Math.min(c.completedPaths, 1) * 100,
};

function buildAchievementContext(): AchievementContext {
  const prog = getProgress();
  const levelInfo = getLevel(prog.totalXp);
  const activePaths = getActivePaths();

  return {
    totalLessonsCompleted: prog.totalLessonsCompleted,
    totalLabsCompleted: prog.totalLabsCompleted,
    currentStreak: prog.currentStreak,
    longestStreak: prog.longestStreak,
    totalXp: prog.totalXp,
    level: levelInfo.level,
    noteCount: getNoteCount(),
    domains: {},
    perfectQuizzes: 0,
    totalPaths: activePaths.length,
    completedPaths: activePaths.filter((p) => p.status === "completed").length,
    totalReviews: getTotalReviewsCompleted(),
  };
}

export default function AchievementsPage() {
  const earned = getEarnedAchievements();
  const earnedIds = new Set(earned.map((a) => a.id));
  const ctx = buildAchievementContext();

  const defs = ACHIEVEMENT_DEFS.map((def) => {
    const earnedRecord = earned.find((e) => e.id === def.id);
    return {
      id: def.id,
      type: def.type,
      title: def.title,
      description: def.description,
      icon: def.icon,
      rarity: def.rarity,
      earned: earnedIds.has(def.id),
      earnedAt: earnedRecord?.earnedAt ?? null,
    };
  });

  // Compute progress for unearned achievements
  const progressMap: Record<string, number> = {};
  for (const def of ACHIEVEMENT_DEFS) {
    if (!earnedIds.has(def.id)) {
      const calc = PROGRESS_CALCULATORS[def.id];
      if (calc) {
        progressMap[def.id] = Math.min(Math.max(calc(ctx), 0), 99);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-garden-text">Achievements</h1>
        <p className="text-sm text-garden-text-muted mt-1">
          {earned.length} of {ACHIEVEMENT_DEFS.length} earned
        </p>
      </div>

      <AchievementGrid achievements={defs} progressMap={progressMap} />
    </div>
  );
}
