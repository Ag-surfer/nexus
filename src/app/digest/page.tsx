import type { Metadata } from "next";
import { getDailyActivityRange, getProgress } from "@/services/db/queries/progress";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";
import WeeklyDigest from "@/components/digest/weekly-digest";

export const metadata: Metadata = {
  title: "Weekly Digest — NEXUS",
  description: "Your learning in review",
};

const DAILY_GOAL_XP = 100;

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatDateRange(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
  return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", opts)}`;
}

export default function DigestPage() {
  const today = new Date();

  // This week: last 7 days including today
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);

  // Prior 7 days for week-over-week comparison
  const priorEnd = new Date(weekStart);
  priorEnd.setDate(weekStart.getDate() - 1);
  const priorStart = new Date(priorEnd);
  priorStart.setDate(priorEnd.getDate() - 6);

  const weekActivity = getDailyActivityRange(toDateStr(weekStart), toDateStr(today));
  const priorActivity = getDailyActivityRange(toDateStr(priorStart), toDateStr(priorEnd));

  // Aggregates
  const totalXP = weekActivity.reduce((s, d) => s + d.xpEarned, 0);
  const lessonsCompleted = weekActivity.reduce((s, d) => s + d.lessonsCompleted, 0);
  const reviewsCompleted = weekActivity.reduce((s, d) => s + d.reviewsCompleted, 0);
  const activeDays = weekActivity.filter((d) => d.xpEarned > 0).length;
  const avgXPPerActiveDay = activeDays > 0 ? Math.round(totalXP / activeDays) : 0;

  // Week-over-week XP change
  const priorXP = priorActivity.reduce((s, d) => s + d.xpEarned, 0);
  const xpChangePercent =
    priorXP === 0 ? (totalXP > 0 ? 100 : 0) : Math.round(((totalXP - priorXP) / priorXP) * 100);

  // Progress & streak
  const progress = getProgress();

  // Domain breakdown from active paths
  const paths = getActivePaths();
  const domainMap: Record<string, { completed: number; total: number }> = {};
  for (const path of paths) {
    const lessons = getLessonsByPath(path.id);
    const completed = lessons.filter((l) => l.status === "completed").length;
    if (!domainMap[path.domain]) domainMap[path.domain] = { completed: 0, total: 0 };
    domainMap[path.domain].completed += completed;
    domainMap[path.domain].total += lessons.length;
  }

  const domainColorMap: Record<string, { color: string; bar: string }> = {
    cs: { color: "text-garden-gold", bar: "bg-garden-gold" },
    infrastructure: { color: "text-garden-cyan", bar: "bg-garden-cyan" },
    security: { color: "text-garden-rose", bar: "bg-garden-rose" },
    "ai-ml": { color: "text-garden-violet", bar: "bg-garden-violet" },
  };

  const domains = Object.entries(domainMap)
    .filter(([, v]) => v.total > 0)
    .map(([domain, v]) => ({
      domain,
      label: domain,
      completed: v.completed,
      total: v.total,
      color: domainColorMap[domain]?.color ?? "text-garden-gold",
      bar: domainColorMap[domain]?.bar ?? "bg-garden-gold",
    }));

  return (
    <WeeklyDigest
      weekActivity={weekActivity}
      totalXP={totalXP}
      lessonsCompleted={lessonsCompleted}
      reviewsCompleted={reviewsCompleted}
      activeDays={activeDays}
      avgXPPerActiveDay={avgXPPerActiveDay}
      xpChangePercent={xpChangePercent}
      currentStreak={progress.currentStreak}
      domains={domains}
      dateRangeLabel={formatDateRange(weekStart, today)}
      dailyGoalXP={DAILY_GOAL_XP}
    />
  );
}
