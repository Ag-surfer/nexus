import type { StudentContext } from "./types";
import { getProgress } from "@/services/db/queries/progress";
import { getLessonsByPath } from "@/services/db/queries/lessons";

export function buildStudentContext(pathId?: string, lessonId?: string): StudentContext {
  const prog = getProgress();

  const recentScores: number[] = [];
  const completedSkills: string[] = [];

  if (pathId) {
    const lessons = getLessonsByPath(pathId);
    for (const lesson of lessons) {
      if (lesson.status === "completed" && lesson.masteryScore != null) {
        recentScores.push(lesson.masteryScore);
      }
    }
  }

  const skills = prog.skillsJson as string[] | null;
  if (Array.isArray(skills)) {
    completedSkills.push(...skills);
  }

  return {
    level: prog.currentLevel,
    totalXp: prog.totalXp,
    completedSkills,
    recentScores: recentScores.slice(-10),
    currentStreak: prog.currentStreak,
    currentPathId: pathId,
    currentLessonId: lessonId,
  };
}
