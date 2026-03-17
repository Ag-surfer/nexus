import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { getLabTemplate } from "@/services/sandbox/templates";
import { startOrResumeSession } from "@/services/sandbox/session-manager";

const CreateSchema = z.object({
  templateId: z.string().min(1),
  // lessonId is optional — standalone sessions (launched from dashboard) omit it.
  lessonId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { templateId, lessonId } = parsed.data;

    const template = getLabTemplate(templateId);
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    // Deduplicates: if a running session already exists for this template it is
    // returned as-is instead of spinning up a duplicate container.
    const session = await startOrResumeSession(templateId, lessonId);

    return NextResponse.json({
      sessionId: session.id,
      containerId: session.containerId,
      status: session.status,
      templateId,
      portMappings: session.portMappings,
      expiresAt: session.expiresAt,
      timeRemainingSeconds: session.timeRemainingSeconds,
      template: {
        name: template.name,
        objectives: template.objectives,
        total_xp: template.total_xp,
        estimated_minutes: template.estimated_minutes,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const isLimit = message.includes("Maximum of");
    return NextResponse.json({ error: message }, { status: isLimit ? 429 : 500 });
  }
}
