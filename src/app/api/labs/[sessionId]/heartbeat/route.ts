import { NextResponse } from "next/server";
import { recordHeartbeat } from "@/services/sandbox/session-manager";

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

/**
 * POST /api/labs/[sessionId]/heartbeat
 * Refreshes lastActivityAt so the session is not marked idle.
 * Clients should call this every 30–60 seconds while the lab tab is open.
 */
export async function POST(_req: Request, { params }: RouteParams): Promise<NextResponse> {
  try {
    const { sessionId } = await params;
    recordHeartbeat(sessionId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
