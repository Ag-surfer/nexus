import { XP_VALUES } from "@/lib/constants";

export interface XPEvent {
  type: keyof typeof XP_VALUES;
  score?: { passed: number; total: number };
  firstAttempt?: boolean;
  streakDays?: number;
}

export interface XPResult {
  base: number;
  bonus: number;
  total: number;
  breakdown: string[];
}

export function calculateXP(event: XPEvent): XPResult {
  const breakdown: string[] = [];
  let base: number = XP_VALUES[event.type];
  let bonus = 0;

  if (event.score && event.score.total > 0) {
    const ratio = event.score.passed / event.score.total;
    base = Math.round(base * ratio);
    breakdown.push(`Base: ${base} XP (${Math.round(ratio * 100)}% score)`);
  } else {
    breakdown.push(`Base: ${base} XP`);
  }

  if (event.firstAttempt) {
    const firstBonus = Math.round(base * 0.25);
    bonus += firstBonus;
    breakdown.push(`First attempt: +${firstBonus} XP`);
  }

  if (event.streakDays && event.streakDays >= 7) {
    bonus += XP_VALUES.daily_streak_bonus;
    breakdown.push(`Streak bonus: +${XP_VALUES.daily_streak_bonus} XP`);
  }

  if (event.type === "quiz_perfect" && event.score?.passed === event.score?.total) {
    bonus += XP_VALUES.quiz_perfect_bonus;
    breakdown.push(`Perfect quiz: +${XP_VALUES.quiz_perfect_bonus} XP`);
  }

  return { base, bonus, total: base + bonus, breakdown };
}
