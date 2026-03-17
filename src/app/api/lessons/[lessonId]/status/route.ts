import { NextResponse } from "next/server";
import { updateLessonStatus } from "@/services/db/queries/lessons";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const { lessonId } = await params;

  try {
    const body = await request.json();
    const status = body.status as string;

    if (!["locked", "available", "in_progress", "completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    updateLessonStatus(lessonId, status);
    return NextResponse.json({ lessonId, status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
