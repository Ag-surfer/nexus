import { NextResponse } from "next/server";
import { getActiveSessions } from "@/services/sandbox/session-manager";

/**
 * GET /api/labs/active
 * Returns all currently active (running + non-expired) lab sessions with
 * their time-remaining values. Used by the dashboard to show persistent labs.
 */
export function GET(): NextResponse {
  try {
    const sessions = getActiveSessions();
    return NextResponse.json({ sessions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
