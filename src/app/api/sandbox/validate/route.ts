import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { getLabTemplate } from "@/services/sandbox/templates";
import { validateLab } from "@/services/sandbox/validator";
import { updateLabStatus, completeLabSession, getLabSessionById } from "@/services/db/queries/labs";
import { addXP, updateStreak, recordDailyActivity } from "@/services/db/queries/progress";
import { completeLesson } from "@/services/db/queries/lessons";

const ValidateSchema = z.object({
  containerId: z.string().min(1),
  sessionId: z.string().min(1),
  templateId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ValidateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { containerId, sessionId, templateId } = parsed.data;

    const template = getLabTemplate(templateId);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    const result = validateLab(containerId, template);
    const fullyComplete = result.score === 100;

    if (fullyComplete) {
      // Full completion: persist via completeLabSession for richer tracking.
      completeLabSession(sessionId, result);

      // If this session was linked to a real lesson, mark it completed too.
      const session = getLabSessionById(sessionId);
      if (session?.lessonId) {
        completeLesson(session.lessonId, result.score);
      }
    } else {
      // Partial: keep session running, store partial result.
      updateLabStatus(sessionId, "running", result);
    }

    // Award XP for any objectives passed.
    if (result.totalXpEarned > 0) {
      addXP(result.totalXpEarned);
      const today = new Date().toISOString().slice(0, 10);
      updateStreak(today);
      recordDailyActivity({
        date: today,
        xpEarned: result.totalXpEarned,
        labsCompleted: fullyComplete ? 1 : 0,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
