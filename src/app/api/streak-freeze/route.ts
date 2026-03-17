import { NextRequest, NextResponse } from "next/server";
import { buyStreakFreeze, getStreakFreezeCount } from "@/services/db/queries/progress";
import { STREAK_FREEZE_COST } from "@/services/gamification/goals";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json() as { action?: unknown };
    const action = body.action;

    if (action !== "buy" && action !== "use") {
      return NextResponse.json(
        { error: 'action must be "buy" or "use"' },
        { status: 400 },
      );
    }

    if (action === "buy") {
      const result = buyStreakFreeze();

      if (!result.success) {
        return NextResponse.json(
          {
            error: `Not enough XP. A streak freeze costs ${STREAK_FREEZE_COST} XP.`,
            streakFreezes: result.freezes,
          },
          { status: 402 },
        );
      }

      return NextResponse.json({
        ok: true,
        streakFreezes: result.freezes,
        xpSpent: STREAK_FREEZE_COST,
      });
    }

    // action === "use" — manual use is read-only from the API perspective;
    // automatic consumption happens inside updateStreak. We just report count.
    const freezes = getStreakFreezeCount();
    return NextResponse.json({ ok: true, streakFreezes: freezes });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
