import { LEVEL_THRESHOLDS } from "@/lib/constants";

export interface LevelInfo {
  level: number;
  title: string;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
}

export function getLevel(totalXP: number): LevelInfo {
  let tierIndex = 0;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i].xp) {
      tierIndex = i;
      break;
    }
  }

  const tier = LEVEL_THRESHOLDS[tierIndex];
  const nextTier = LEVEL_THRESHOLDS[tierIndex + 1];

  if (!nextTier) {
    return {
      level: tier.level,
      title: tier.title,
      currentXP: totalXP,
      nextLevelXP: tier.xp,
      progress: 100,
    };
  }

  const tierXPRange = nextTier.xp - tier.xp;
  const tierLevelRange = nextTier.level - tier.level;
  const xpPerLevel = tierXPRange / tierLevelRange;
  const xpIntoTier = totalXP - tier.xp;
  const levelsIntoTier = Math.floor(xpIntoTier / xpPerLevel);

  const currentLevel = tier.level + levelsIntoTier;
  const currentLevelXP = tier.xp + levelsIntoTier * xpPerLevel;
  const nextLevelXP = currentLevelXP + xpPerLevel;
  const progressToNext = ((totalXP - currentLevelXP) / xpPerLevel) * 100;

  return {
    level: currentLevel,
    title: tier.title,
    currentXP: totalXP,
    nextLevelXP: Math.round(nextLevelXP),
    progress: Math.min(Math.round(progressToNext), 100),
  };
}
