import { NextRequest, NextResponse } from "next/server";
import { getProgress, getDailyActivity, setDailyGoal } from "@/services/db/queries/progress";
import { getDailyGoalProgress, getGoalTier, GOAL_TIERS } from "@/services/gamification/goals";

export async function GET(): Promise<NextResponse> {
  try {
    const progress = getProgress();
    const today = new Date().toISOString().slice(0, 10);
    const activity = getDailyActivity(today);

    const xpToday = activity?.xpEarned ?? 0;
    const goalProgress = getDailyGoalProgress(xpToday, progress.dailyGoalXp);
    const tier = getGoalTier(progress.dailyGoalXp);

    return NextResponse.json({
      tier,
      progress: goalProgress,
      streakFreezes: progress.streakFreezes,
      streakFreezeUsedDate: progress.streakFreezeUsedDate ?? null,
      availableTiers: GOAL_TIERS,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json() as { dailyGoalXp?: unknown };
    const raw = body.dailyGoalXp;

    if (typeof raw !== "number" || !Number.isInteger(raw) || raw <= 0) {
      return NextResponse.json(
        { error: "dailyGoalXp must be a positive integer" },
        { status: 400 },
      );
    }

    const validXp = GOAL_TIERS.map((t) => t.xp) as number[];
    if (!validXp.includes(raw)) {
      return NextResponse.json(
        { error: `dailyGoalXp must be one of: ${validXp.join(", ")}` },
        { status: 400 },
      );
    }

    setDailyGoal(raw);
    const tier = getGoalTier(raw);

    return NextResponse.json({ ok: true, tier });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
