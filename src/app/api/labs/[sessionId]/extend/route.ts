import { NextResponse } from "next/server";
import { extendSession } from "@/services/sandbox/session-manager";

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

/**
 * POST /api/labs/[sessionId]/extend
 * Adds 30 minutes to the session's expiresAt. Maximum 3 extensions per session.
 * Returns the updated LabSessionInfo on success, or 400 if the limit is reached.
 */
export async function POST(_req: Request, { params }: RouteParams): Promise<NextResponse> {
  try {
    const { sessionId } = await params;
    const updated = extendSession(sessionId);
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";

    // Distinguish "limit reached / not found" (400) from infrastructure errors (500).
    const isClientError =
      message.includes("maximum number of times") ||
      message.includes("not found");

    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 500 });
  }
}
