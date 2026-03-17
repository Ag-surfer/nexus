/**
 * SM-2 Spaced Repetition Algorithm
 *
 * Pure math service — no DB, no side effects.
 * Implements the SuperMemo SM-2 algorithm for scheduling reviews.
 */

export interface SM2State {
  easinessFactor: number; // stored as int (EF * 100), e.g. 250 = 2.5
  interval: number; // days until next review
  repetitions: number; // consecutive correct responses
}

export interface SM2Update extends SM2State {
  nextReviewDate: string; // ISO date string (YYYY-MM-DD)
}

/**
 * Returns the default SM-2 state for a new review item.
 */
export function getInitialSM2State(): SM2State {
  return { easinessFactor: 250, interval: 0, repetitions: 0 };
}

/**
 * Calculates the next SM-2 state after a review.
 *
 * @param state - Current SM-2 state
 * @param quality - Self-assessed quality (0-5):
 *   0 = complete blackout
 *   1 = wrong, remembered on seeing answer
 *   2 = wrong, but answer felt familiar
 *   3 = correct with serious difficulty
 *   4 = correct with some hesitation
 *   5 = perfect, instant recall
 * @param today - Override for today's date (testing)
 */
export function calculateSM2(
  state: SM2State,
  quality: number,
  today?: Date,
): SM2Update {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const now = today ?? new Date();

  let { easinessFactor, interval, repetitions } = state;

  // EF adjustment: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  easinessFactor = Math.max(130, easinessFactor + Math.round(efDelta * 100));

  if (q < 3) {
    // Failed — reset to beginning
    repetitions = 0;
    interval = 1;
  } else {
    // Passed
    repetitions += 1;
    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 6;
    } else {
      interval = Math.round(interval * (easinessFactor / 100));
    }
  }

  const nextDate = new Date(now);
  nextDate.setDate(nextDate.getDate() + interval);
  const nextReviewDate = nextDate.toISOString().slice(0, 10);

  return { easinessFactor, interval, repetitions, nextReviewDate };
}

/**
 * Returns true if the item is overdue for review.
 */
export function isOverdue(nextReviewDate: string, today?: Date): boolean {
  const now = today ?? new Date();
  const todayStr = now.toISOString().slice(0, 10);
  return nextReviewDate <= todayStr;
}

/**
 * Returns a numeric urgency score for sorting due items.
 * Higher = more overdue = should be reviewed first.
 */
export function getUrgencyScore(nextReviewDate: string, today?: Date): number {
  const now = today ?? new Date();
  const due = new Date(nextReviewDate);
  const diffMs = now.getTime() - due.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}
