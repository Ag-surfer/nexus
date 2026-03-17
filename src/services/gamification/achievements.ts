export interface AchievementDef {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  totalLessonsCompleted: number;
  totalLabsCompleted: number;
  currentStreak: number;
  longestStreak: number;
  totalXp: number;
  level: number;
  noteCount: number;
  domains: Record<string, { completed: boolean }>;
  perfectQuizzes: number;
  totalPaths: number;
  completedPaths: number;
  totalReviews: number;
}

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // Milestones
  { id: "first_lesson", type: "milestone", title: "First Steps", description: "Complete your first lesson", icon: "sprout", rarity: "common", check: (c) => c.totalLessonsCompleted >= 1 },
  { id: "first_lab", type: "milestone", title: "Hands On", description: "Complete your first lab", icon: "terminal", rarity: "common", check: (c) => c.totalLabsCompleted >= 1 },
  { id: "first_quiz", type: "milestone", title: "Pop Quiz!", description: "Pass your first quiz", icon: "brain", rarity: "common", check: (c) => c.perfectQuizzes >= 0 && c.totalLessonsCompleted >= 1 },
  { id: "first_note", type: "milestone", title: "Dear Diary", description: "Create your first note", icon: "pencil", rarity: "common", check: (c) => c.noteCount >= 1 },

  // Streaks
  { id: "streak_3", type: "streak", title: "Getting Warmed Up", description: "Maintain a 3-day streak", icon: "flame", rarity: "common", check: (c) => c.currentStreak >= 3 },
  { id: "streak_7", type: "streak", title: "Weekly Warrior", description: "Maintain a 7-day streak", icon: "flame", rarity: "rare", check: (c) => c.currentStreak >= 7 },
  { id: "streak_14", type: "streak", title: "Fortnight Focus", description: "Maintain a 14-day streak", icon: "flame", rarity: "rare", check: (c) => c.currentStreak >= 14 },
  { id: "streak_30", type: "streak", title: "Monthly Master", description: "Maintain a 30-day streak", icon: "flame", rarity: "epic", check: (c) => c.currentStreak >= 30 },
  { id: "streak_100", type: "streak", title: "Centurion", description: "Maintain a 100-day streak", icon: "flame", rarity: "legendary", check: (c) => c.currentStreak >= 100 },

  // Volume
  { id: "ten_notes", type: "volume", title: "Note Taker", description: "Create 10 notes", icon: "notebook", rarity: "common", check: (c) => c.noteCount >= 10 },
  { id: "fifty_lessons", type: "volume", title: "Scholar", description: "Complete 50 lessons", icon: "book", rarity: "rare", check: (c) => c.totalLessonsCompleted >= 50 },
  { id: "twenty_labs", type: "volume", title: "Lab Rat", description: "Complete 20 labs", icon: "flask", rarity: "rare", check: (c) => c.totalLabsCompleted >= 20 },

  // Mastery
  { id: "perfect_quiz", type: "mastery", title: "Perfectionist", description: "Score 100% on a quiz", icon: "star", rarity: "rare", check: (c) => c.perfectQuizzes >= 1 },
  { id: "three_perfect", type: "mastery", title: "Hat Trick", description: "Score 100% on 3 quizzes", icon: "trophy", rarity: "epic", check: (c) => c.perfectQuizzes >= 3 },
  { id: "domain_complete", type: "mastery", title: "Domain Expert", description: "Complete all paths in a domain", icon: "crown", rarity: "epic", check: (c) => Object.values(c.domains).some((d) => d.completed) },

  // Levels
  { id: "level_5", type: "level", title: "Sprout", description: "Reach level 5", icon: "seedling", rarity: "common", check: (c) => c.level >= 5 },
  { id: "level_10", type: "level", title: "Sapling", description: "Reach level 10", icon: "tree", rarity: "rare", check: (c) => c.level >= 10 },
  { id: "level_20", type: "level", title: "Mighty Oak", description: "Reach level 20", icon: "tree", rarity: "epic", check: (c) => c.level >= 20 },
  { id: "level_35", type: "level", title: "Ancient One", description: "Reach level 35", icon: "mountain", rarity: "epic", check: (c) => c.level >= 35 },
  { id: "level_50", type: "level", title: "Mycelium", description: "Reach level 50", icon: "network", rarity: "legendary", check: (c) => c.level >= 50 },

  // Reviews
  { id: "first_review", type: "review", title: "Memory Keeper", description: "Complete your first review", icon: "brain", rarity: "common", check: (c) => c.totalReviews >= 1 },
  { id: "review_streak_7", type: "review", title: "Spaced Repeater", description: "Review 7 days in a row", icon: "repeat", rarity: "rare", check: (c) => c.currentStreak >= 7 && c.totalReviews >= 7 },
  { id: "review_master_100", type: "review", title: "Memory Palace", description: "Complete 100 reviews", icon: "castle", rarity: "epic", check: (c) => c.totalReviews >= 100 },

  // Special
  { id: "cross_domain", type: "special", title: "Renaissance", description: "Complete paths in 2+ domains", icon: "compass", rarity: "epic", check: (c) => Object.values(c.domains).filter((d) => d.completed).length >= 2 },
  { id: "speed_learner", type: "special", title: "Speed Learner", description: "Complete a path in under 7 days", icon: "zap", rarity: "rare", check: (c) => c.completedPaths >= 1 },
];

export function checkAchievements(ctx: AchievementContext, earnedIds: string[]): AchievementDef[] {
  const earnedSet = new Set(earnedIds);
  return ACHIEVEMENT_DEFS.filter((def) => !earnedSet.has(def.id) && def.check(ctx));
}
