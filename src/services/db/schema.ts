import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const learningPaths = sqliteTable("learning_paths", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  domain: text("domain").notNull(),
  difficulty: text("difficulty").notNull().default("beginner"),
  estimatedHours: integer("estimated_hours").notNull().default(0),
  curriculumJson: text("curriculum_json", { mode: "json" }).$type<unknown[]>().default(sql`'[]'`),
  skillTreeJson: text("skill_tree_json", { mode: "json" }).$type<unknown[]>().default(sql`'[]'`),
  status: text("status").notNull().default("active"),
  startedAt: text("started_at").default(sql`(CURRENT_TIMESTAMP)`),
  completedAt: text("completed_at"),
});

export const lessons = sqliteTable("lessons", {
  id: text("id").primaryKey(),
  pathId: text("path_id").notNull().references(() => learningPaths.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  title: text("title").notNull(),
  type: text("type").notNull().default("concept"),
  contentJson: text("content_json", { mode: "json" }).$type<Record<string, unknown>>().default(sql`'{}'`),
  objectives: text("objectives", { mode: "json" }).$type<string[]>().default(sql`'[]'`),
  labTemplateId: text("lab_template_id"),
  xpReward: integer("xp_reward").notNull().default(50),
  status: text("status").notNull().default("locked"),
  startedAt: text("started_at"),
  completedAt: text("completed_at"),
  masteryScore: integer("mastery_score"),
});

export const labSessions = sqliteTable("lab_sessions", {
  id: text("id").primaryKey(),
  // lessonId is nullable — sessions launched from the dashboard have no lesson
  lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "cascade" }),
  containerId: text("container_id"),
  containerStatus: text("container_status").notNull().default("pending"),
  portMappings: text("port_mappings", { mode: "json" }).$type<Record<string, number>>().default(sql`'{}'`),
  startedAt: text("started_at").default(sql`(CURRENT_TIMESTAMP)`),
  lastActivityAt: text("last_activity_at"),
  completedAt: text("completed_at"),
  validationResult: text("validation_result", { mode: "json" }).$type<Record<string, unknown> | null>(),
  snapshotPath: text("snapshot_path"),
  // Session-manager fields
  templateId: text("template_id"),
  domain: text("domain"),
  title: text("title"),
  expiresAt: text("expires_at"),
  totalDurationMinutes: integer("total_duration_minutes").notNull().default(60),
  extendedCount: integer("extended_count").notNull().default(0),
});

export const progress = sqliteTable("progress", {
  id: text("id").primaryKey(),
  totalXp: integer("total_xp").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: text("last_active_date"),
  skillsJson: text("skills_json", { mode: "json" }).$type<unknown[]>().default(sql`'[]'`),
  domainsJson: text("domains_json", { mode: "json" }).$type<Record<string, unknown>>().default(sql`'{}'`),
  totalLessonsCompleted: integer("total_lessons_completed").notNull().default(0),
  totalLabsCompleted: integer("total_labs_completed").notNull().default(0),
  totalHours: integer("total_hours").notNull().default(0),
  dailyGoalXp: integer("daily_goal_xp").notNull().default(50),
  streakFreezes: integer("streak_freezes").notNull().default(0),
  streakFreezeUsedDate: text("streak_freeze_used_date"),
});

export const dailyActivity = sqliteTable("daily_activity", {
  date: text("date").primaryKey(),
  xpEarned: integer("xp_earned").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  labsCompleted: integer("labs_completed").notNull().default(0),
  minutesActive: integer("minutes_active").notNull().default(0),
  reviewsCompleted: integer("reviews_completed").notNull().default(0),
  questBonusClaimed: integer("quest_bonus_claimed", { mode: "boolean" }).default(false),
});

export const achievements = sqliteTable("achievements", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  rarity: text("rarity").notNull().default("common"),
  earnedAt: text("earned_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const tutorMessages = sqliteTable("tutor_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  lessonId: text("lesson_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const agentActivity = sqliteTable("agent_activity", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  agent: text("agent").notNull(),
  action: text("action").notNull(),
  details: text("details").notNull(),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const notes = sqliteTable("notes", {
  id: text("id").primaryKey(),
  lessonId: text("lesson_id"),
  pathId: text("path_id"),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  type: text("type").notNull().default("note"),
  domain: text("domain"),
  tags: text("tags", { mode: "json" }).$type<string[]>().default(sql`'[]'`),
  skills: text("skills", { mode: "json" }).$type<string[]>().default(sql`'[]'`),
  diagramId: text("diagram_id"),
  confidence: integer("confidence").notNull().default(0),
  vaultSynced: integer("vault_synced", { mode: "boolean" }).default(false),
  vaultPath: text("vault_path"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const reviewItems = sqliteTable("review_items", {
  id: text("id").primaryKey(),
  lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "cascade" }),
  pathId: text("path_id").references(() => learningPaths.id, { onDelete: "cascade" }),
  domain: text("domain").notNull(),
  topic: text("topic").notNull(),
  questionType: text("question_type").notNull().default("flashcard"),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  hint: text("hint"),
  // SM-2 state
  easinessFactor: integer("easiness_factor").notNull().default(250),
  interval: integer("interval").notNull().default(0),
  repetitions: integer("repetitions").notNull().default(0),
  nextReviewDate: text("next_review_date").notNull(),
  lastReviewedAt: text("last_reviewed_at"),
  // Metadata
  status: text("status").notNull().default("due"),
  timesReviewed: integer("times_reviewed").notNull().default(0),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const gardenPlants = sqliteTable("garden_plants", {
  id: text("id").primaryKey(),
  pathId: text("path_id").references(() => learningPaths.id, { onDelete: "cascade" }),
  domain: text("domain").notNull(),
  species: text("species").notNull(),
  growthStage: integer("growth_stage").notNull().default(0),
  stemHeight: integer("stem_height").notNull().default(0),
  leafCount: integer("leaf_count").notNull().default(0),
  flowerCount: integer("flower_count").notNull().default(0),
  vibrancy: integer("vibrancy").notNull().default(50),
  positionX: integer("position_x").notNull().default(0),
  positionY: integer("position_y").notNull().default(0),
  lastWatered: text("last_watered"),
  updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const challengeRecords = sqliteTable("challenge_records", {
  id: text("id").primaryKey(),
  mode: text("mode").notNull(), // "sprint" | "marathon" | "blitz"
  score: integer("score").notNull().default(0),
  cardsCompleted: integer("cards_completed").notNull().default(0),
  maxCombo: integer("max_combo").notNull().default(0),
  accuracy: integer("accuracy").notNull().default(0), // percentage
  xpEarned: integer("xp_earned").notNull().default(0),
  durationSeconds: integer("duration_seconds").notNull(),
  completedAt: text("completed_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").notNull(), // "achievement" | "quest" | "review" | "lab" | "streak" | "level_up" | "system"
  title: text("title").notNull(),
  message: text("message").notNull(),
  icon: text("icon").notNull(), // lucide icon name
  href: text("href"), // optional link to navigate to
  read: integer("read", { mode: "boolean" }).default(false),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

// ---------------------------------------------------------------------------
// Grokpedia — Personal Knowledge Encyclopedia
// ---------------------------------------------------------------------------

export const grokpediaArticles = sqliteTable("grokpedia_articles", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  domain: text("domain"), // cs | infrastructure | security | ai-ml — nullable
  tags: text("tags", { mode: "json" }).$type<string[]>().default(sql`'[]'`),
  status: text("status").notNull().default("published"), // draft | published | archived
  confidence: integer("confidence").notNull().default(0), // 0-100
  sourceCount: integer("source_count").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  generatedBy: text("generated_by").notNull().default("hermes"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export const grokpediaSources = sqliteTable("grokpedia_sources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleId: text("article_id")
    .notNull()
    .references(() => grokpediaArticles.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  title: text("title").notNull(),
  siteName: text("site_name"),
  snippet: text("snippet"),
  sourceType: text("source_type").notNull(), // reddit | hackernews | stackoverflow | devto | web | github
  fetchedAt: text("fetched_at").notNull(),
  citationIndex: integer("citation_index").notNull(),
});

export const grokpediaBacklinks = sqliteTable("grokpedia_backlinks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fromArticleId: text("from_article_id")
    .notNull()
    .references(() => grokpediaArticles.id, { onDelete: "cascade" }),
  toArticleId: text("to_article_id")
    .notNull()
    .references(() => grokpediaArticles.id, { onDelete: "cascade" }),
  context: text("context"), // surrounding text snippet
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
});

export type LearningPath = typeof learningPaths.$inferSelect; export type NewLearningPath = typeof learningPaths.$inferInsert;
export type Lesson = typeof lessons.$inferSelect; export type NewLesson = typeof lessons.$inferInsert;
export type LabSession = typeof labSessions.$inferSelect; export type NewLabSession = typeof labSessions.$inferInsert;
export type Progress = typeof progress.$inferSelect; export type NewProgress = typeof progress.$inferInsert;
export type DailyActivity = typeof dailyActivity.$inferSelect; export type NewDailyActivity = typeof dailyActivity.$inferInsert;
export type Achievement = typeof achievements.$inferSelect; export type NewAchievement = typeof achievements.$inferInsert;
export type TutorMessage = typeof tutorMessages.$inferSelect; export type NewTutorMessage = typeof tutorMessages.$inferInsert;
export type AgentActivity = typeof agentActivity.$inferSelect; export type NewAgentActivity = typeof agentActivity.$inferInsert;
export type Note = typeof notes.$inferSelect; export type NewNote = typeof notes.$inferInsert;
export type ReviewItem = typeof reviewItems.$inferSelect; export type NewReviewItem = typeof reviewItems.$inferInsert;
export type GardenPlant = typeof gardenPlants.$inferSelect; export type NewGardenPlant = typeof gardenPlants.$inferInsert;
export type ChallengeRecord = typeof challengeRecords.$inferSelect; export type NewChallengeRecord = typeof challengeRecords.$inferInsert;
export type Notification = typeof notifications.$inferSelect; export type NewNotification = typeof notifications.$inferInsert;
export type GrokpediaArticle = typeof grokpediaArticles.$inferSelect; export type NewGrokpediaArticle = typeof grokpediaArticles.$inferInsert;
export type GrokpediaSource = typeof grokpediaSources.$inferSelect; export type NewGrokpediaSource = typeof grokpediaSources.$inferInsert;
export type GrokpediaBacklink = typeof grokpediaBacklinks.$inferSelect; export type NewGrokpediaBacklink = typeof grokpediaBacklinks.$inferInsert;
