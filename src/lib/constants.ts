export const XP_VALUES = {
  concept: 50,
  tutorial: 75,
  lab_completed: 200,
  lab_first_attempt_bonus: 50,
  quiz_perfect: 150,
  quiz_perfect_bonus: 30,
  quiz_pass: 100,
  checkpoint: 100,
  daily_streak_bonus: 25,
  review_completed: 50,
} as const;

export const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0, title: "Seedling" },
  { level: 5, xp: 2500, title: "Sprout" },
  { level: 10, xp: 10000, title: "Sapling" },
  { level: 20, xp: 40000, title: "Tree" },
  { level: 35, xp: 120000, title: "Ancient Oak" },
  { level: 50, xp: 300000, title: "Mycelium Network" },
] as const;

export const DOMAIN_COLORS = {
  cs: { color: "garden-gold", emoji: "🌻", plant: "Sunflower" },
  infrastructure: { color: "garden-cyan", emoji: "🌲", plant: "Evergreen" },
  security: { color: "garden-rose", emoji: "🌹", plant: "Rose" },
  "ai-ml": { color: "garden-violet", emoji: "🌸", plant: "Cherry Blossom" },
} as const;
