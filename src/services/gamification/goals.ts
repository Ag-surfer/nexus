/**
 * Daily Goals Engine
 *
 * Pure deterministic service — no DB calls, no AI.
 * Same input → same output, every time.
 */

export const GOAL_TIERS = [
  { id: "casual",  label: "Casual",  xp: 25,  description: "A gentle pace" },
  { id: "regular", label: "Regular", xp: 50,  description: "Steady growth" },
  { id: "serious", label: "Serious", xp: 100, description: "Committed learner" },
  { id: "intense", label: "Intense", xp: 200, description: "All-in" },
] as const;

export type GoalTier = (typeof GOAL_TIERS)[number];

/** Cost in XP to purchase one streak freeze. */
export const STREAK_FREEZE_COST = 500;

export interface DailyGoalProgress {
  current: number;
  target: number;
  percent: number;
  met: boolean;
}

/**
 * Calculate how far the user is toward their daily XP goal.
 * Percent is clamped to [0, 100].
 */
export function getDailyGoalProgress(
  xpEarned: number,
  dailyGoalXp: number,
): DailyGoalProgress {
  const target = Math.max(1, dailyGoalXp);
  const current = Math.max(0, xpEarned);
  const percent = Math.min(100, Math.round((current / target) * 100));
  return { current, target, percent, met: current >= target };
}

/**
 * Return the GoalTier whose XP value matches dailyGoalXp.
 * Falls back to "regular" (50 XP) if no exact match found.
 */
export function getGoalTier(dailyGoalXp: number): GoalTier {
  const match = GOAL_TIERS.find((t) => t.xp === dailyGoalXp);
  return match ?? GOAL_TIERS[1]; // "regular" as default
}
