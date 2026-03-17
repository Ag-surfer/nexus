export interface StreakResult {
  changed: boolean;
  newStreak: number;
  increment?: boolean;
  reset?: boolean;
  isNewLongest?: boolean;
}

export function checkStreak(
  lastActiveDate: string | null,
  today: string,
  currentStreak: number,
  longestStreak: number
): StreakResult {
  if (!lastActiveDate) {
    return { changed: true, newStreak: 1, increment: true, isNewLongest: longestStreak === 0 };
  }

  if (lastActiveDate === today) {
    return { changed: false, newStreak: currentStreak };
  }

  const lastDate = new Date(lastActiveDate);
  const todayDate = new Date(today);
  const diffMs = todayDate.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    const newStreak = currentStreak + 1;
    return {
      changed: true,
      newStreak,
      increment: true,
      isNewLongest: newStreak > longestStreak,
    };
  }

  return { changed: true, newStreak: 1, reset: true, isNewLongest: false };
}
