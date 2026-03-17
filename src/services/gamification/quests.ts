/**
 * Daily Quests Engine
 *
 * Deterministic quest generation based on date + user level.
 * No DB table — completion is computed from dailyActivity.
 */

import type { DailyActivity } from "@/services/db/schema";

export interface Quest {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  current: number;
  completed: boolean;
  type: "xp" | "lessons" | "reviews" | "streak";
}

export interface DailyQuestsResult {
  quests: Quest[];
  allCompleted: boolean;
  bonusClaimed: boolean;
  bonusXP: number;
}

const QUEST_POOL = [
  { id: "earn_xp", type: "xp" as const, title: "XP Harvest", icon: "sparkles", descFn: (t: number) => `Earn ${t} XP today`, targetFn: (level: number) => Math.max(50, Math.min(300, level * 25 + 50)) },
  { id: "complete_lesson", type: "lessons" as const, title: "Lesson Learner", icon: "book", descFn: (t: number) => `Complete ${t} lesson${t > 1 ? "s" : ""} today`, targetFn: (level: number) => level >= 10 ? 2 : 1 },
  { id: "review_cards", type: "reviews" as const, title: "Memory Refresh", icon: "rotate", descFn: (t: number) => `Review ${t} card${t > 1 ? "s" : ""} today`, targetFn: (level: number) => Math.max(3, Math.min(10, level + 2)) },
  { id: "earn_xp_big", type: "xp" as const, title: "XP Sprint", icon: "zap", descFn: (t: number) => `Earn ${t} XP today`, targetFn: (level: number) => Math.max(100, Math.min(500, level * 40 + 100)) },
  { id: "review_many", type: "reviews" as const, title: "Review Blitz", icon: "layers", descFn: (t: number) => `Review ${t} cards today`, targetFn: (level: number) => Math.max(5, Math.min(15, level * 2)) },
  { id: "streak_keeper", type: "streak" as const, title: "Streak Keeper", icon: "flame", descFn: () => "Keep your streak alive today", targetFn: () => 1 },
] as const;

const QUEST_BONUS_XP = 75;

/**
 * Deterministic daily quest selection.
 * Uses the date string as seed to pick 3 quests per day.
 */
function hashDate(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash + dateStr.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function selectDailyQuests(dateStr: string): number[] {
  const hash = hashDate(dateStr);
  const indices: number[] = [];
  const usedTypes = new Set<string>();

  // Always include streak quest
  indices.push(5); // streak_keeper
  usedTypes.add("streak");

  // Pick 2 more unique-type quests
  const pool = [0, 1, 2, 3, 4];
  let offset = hash;
  while (indices.length < 3 && pool.length > 0) {
    const idx = offset % pool.length;
    const questIdx = pool[idx];
    const quest = QUEST_POOL[questIdx];
    if (!usedTypes.has(quest.type)) {
      indices.push(questIdx);
      usedTypes.add(quest.type);
    }
    pool.splice(idx, 1);
    offset = Math.floor(offset / 7) + 1;
  }

  return indices;
}

function getCurrentValue(
  type: "xp" | "lessons" | "reviews" | "streak",
  activity: DailyActivity | null,
  currentStreak: number,
): number {
  if (!activity && type !== "streak") return 0;
  switch (type) {
    case "xp": return activity?.xpEarned ?? 0;
    case "lessons": return activity?.lessonsCompleted ?? 0;
    case "reviews": return activity?.reviewsCompleted ?? 0;
    case "streak": return currentStreak > 0 ? 1 : 0;
  }
}

/**
 * Generate today's quests with completion status.
 */
export function getDailyQuests(
  level: number,
  activity: DailyActivity | null,
  currentStreak: number,
  dateStr?: string,
): DailyQuestsResult {
  const today = dateStr ?? new Date().toISOString().slice(0, 10);
  const selectedIndices = selectDailyQuests(today);

  const quests: Quest[] = selectedIndices.map((i) => {
    const def = QUEST_POOL[i];
    const target = def.targetFn(level);
    const current = getCurrentValue(def.type, activity, currentStreak);
    return {
      id: def.id,
      title: def.title,
      description: def.descFn(target),
      icon: def.icon,
      target,
      current: Math.min(current, target),
      completed: current >= target,
      type: def.type,
    };
  });

  const allCompleted = quests.every((q) => q.completed);
  const bonusClaimed = activity?.questBonusClaimed ?? false;

  return {
    quests,
    allCompleted,
    bonusClaimed,
    bonusXP: QUEST_BONUS_XP,
  };
}

export { QUEST_BONUS_XP };
