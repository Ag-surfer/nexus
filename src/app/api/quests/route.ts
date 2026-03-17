import { NextResponse } from "next/server";
import { getProgress, getDailyActivity } from "@/services/db/queries/progress";
import { getLevel } from "@/services/gamification/levels";
import { getDailyQuests } from "@/services/gamification/quests";

export async function GET() {
  try {
    const progress = getProgress();
    const levelInfo = getLevel(progress.totalXp);
    const today = new Date().toISOString().slice(0, 10);
    const activity = getDailyActivity(today);

    const result = getDailyQuests(levelInfo.level, activity, progress.currentStreak, today);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
