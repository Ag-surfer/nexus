import { NextResponse } from "next/server";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";

export async function GET() {
  const paths = getActivePaths();

  const result = paths.map((path) => {
    const lessons = getLessonsByPath(path.id);
    const completed = lessons.filter((l) => l.status === "completed").length;
    return {
      id: path.id,
      title: path.title,
      domain: path.domain,
      difficulty: path.difficulty,
      lessonsCompleted: completed,
      totalLessons: lessons.length,
      status: path.status,
    };
  });

  return NextResponse.json(result);
}
