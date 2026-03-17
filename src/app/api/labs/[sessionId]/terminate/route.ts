import { NextResponse } from "next/server";
import { terminateSession } from "@/services/sandbox/session-manager";

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

/**
 * POST /api/labs/[sessionId]/terminate
 * Immediately destroys the container and marks the session as "stopped".
 * Returns { terminated: true } on success.
 */
export async function POST(_req: Request, { params }: RouteParams): Promise<NextResponse> {
  try {
    const { sessionId } = await params;
    await terminateSession(sessionId);
    return NextResponse.json({ terminated: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const isNotFound = message.includes("not found");
    return NextResponse.json({ error: message }, { status: isNotFound ? 404 : 500 });
  }
}
