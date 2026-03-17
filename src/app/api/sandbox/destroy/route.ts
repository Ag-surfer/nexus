import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { destroyContainer } from "@/services/sandbox/container";
import { updateLabStatus } from "@/services/db/queries/labs";

const DestroySchema = z.object({
  sessionId: z.string().min(1),
  containerId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DestroySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { sessionId, containerId } = parsed.data;
    destroyContainer(containerId);
    updateLabStatus(sessionId, "stopped");

    return NextResponse.json({ containerId, status: "destroyed" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
