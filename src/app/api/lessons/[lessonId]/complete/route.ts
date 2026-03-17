import { NextResponse } from "next/server";
import { completeLesson, getLessonsByPath, updateLessonStatus } from "@/services/db/queries/lessons";
import { addXP, getProgress, updateStreak, recordDailyActivity } from "@/services/db/queries/progress";
import { getEarnedAchievementIds, recordAchievement } from "@/services/db/queries/achievements";
import { getNoteCount } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";
import { createReviewItems, getTotalReviewsCompleted } from "@/services/db/queries/reviews";
import { checkAchievements, type AchievementContext } from "@/services/gamification/achievements";
import { getLevel } from "@/services/gamification/levels";
import { invokeAgent } from "@/agents/router";
import { db } from "@/services/db";
import { lessons, learningPaths, progress as progressTable } from "@/services/db/schema";
import { eq } from "drizzle-orm";
import { notifyAchievementUnlocked, notifyLevelUp } from "@/services/notifications/notify";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const { lessonId } = await params;

  try {
    const body = await request.json();
    const masteryScore = (body.masteryScore as number) ?? 80;

    const lesson = db.select().from(lessons).where(eq(lessons.id, lessonId)).get();
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const progBefore = getProgress();
    const levelBefore = getLevel(progBefore.totalXp);

    completeLesson(lessonId, masteryScore);
    addXP(lesson.xpReward);

    const today = new Date().toISOString().slice(0, 10);
    updateStreak(today);
    recordDailyActivity({ date: today, xpEarned: lesson.xpReward, lessonsCompleted: 1 });

    // Increment totalLessonsCompleted
    const prog = getProgress();
    db.update(progressTable)
      .set({ totalLessonsCompleted: prog.totalLessonsCompleted + 1 })
      .where(eq(progressTable.id, "default"))
      .run();

    // Unlock next lesson
    let nextLessonId: string | null = null;
    const siblings = getLessonsByPath(lesson.pathId);
    const nextLesson = siblings.find((l) => l.order === lesson.order + 1);
    if (nextLesson && nextLesson.status === "locked") {
      updateLessonStatus(nextLesson.id, "available");
      nextLessonId = nextLesson.id;
    }

    // Check achievements
    const earnedIds = getEarnedAchievementIds();
    const updated = getProgress();
    const levelInfo = getLevel(updated.totalXp);
    const activePaths = getActivePaths();

    const ctx: AchievementContext = {
      totalLessonsCompleted: updated.totalLessonsCompleted,
      totalLabsCompleted: updated.totalLabsCompleted,
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      totalXp: updated.totalXp,
      level: levelInfo.level,
      noteCount: getNoteCount(),
      domains: {},
      perfectQuizzes: masteryScore === 100 ? 1 : 0,
      totalPaths: activePaths.length,
      completedPaths: activePaths.filter((p) => p.status === "completed").length,
      totalReviews: getTotalReviewsCompleted(),
    };

    const newAchievements = checkAchievements(ctx, earnedIds);
    for (const ach of newAchievements) {
      recordAchievement({ id: ach.id, type: ach.type, title: ach.title, description: ach.description, icon: ach.icon, rarity: ach.rarity });
      notifyAchievementUnlocked(ach.title, ach.rarity);
    }

    // Notify on level up
    if (levelInfo.level > levelBefore.level) {
      notifyLevelUp(levelInfo.level, levelInfo.title);
    }

    // Auto-generate review items (never blocks lesson completion)
    try {
      const objectives = (lesson.objectives as string[]) ?? [];
      const path = db.select().from(learningPaths).where(eq(learningPaths.id, lesson.pathId)).get();
      const domain = path?.domain ?? "cs";
      const todayStr = new Date().toISOString().slice(0, 10);

      try {
        const result = await invokeAgent({
          action: "generate_review",
          payload: { lessonId, pathId: lesson.pathId, topic: lesson.title, objectives, domain },
        });
        const cards = result.data as { cards: { question: string; answer: string; hint?: string }[] };
        if (cards?.cards?.length > 0) {
          createReviewItems(
            cards.cards.map((c) => ({
              lessonId,
              pathId: lesson.pathId,
              domain,
              topic: lesson.title,
              question: c.question,
              answer: c.answer,
              hint: c.hint ?? null,
              nextReviewDate: todayStr,
            })),
          );
        }
      } catch {
        // Deterministic fallback from objectives
        if (objectives.length > 0) {
          createReviewItems(
            objectives.slice(0, 3).map((obj) => ({
              lessonId,
              pathId: lesson.pathId,
              domain,
              topic: lesson.title,
              question: `What does it mean to: ${obj.toLowerCase()}?`,
              answer: `Key concept from "${lesson.title}": ${obj}`,
              hint: `Think about what you learned in "${lesson.title}"`,
              nextReviewDate: todayStr,
            })),
          );
        }
      }
    } catch {
      // Never block lesson completion
    }

    return NextResponse.json({
      xpEarned: lesson.xpReward,
      newAchievements: newAchievements.map((a) => ({ id: a.id, title: a.title, icon: a.icon, rarity: a.rarity })),
      nextLessonId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
