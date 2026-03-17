import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/services/db";
import { dailyActivity } from "@/services/db/schema";
import { getProgress, getDailyActivity, addXP, recordDailyActivity } from "@/services/db/queries/progress";
import { getLevel } from "@/services/gamification/levels";
import { getDailyQuests, QUEST_BONUS_XP } from "@/services/gamification/quests";
import { notifyQuestBonusClaimed } from "@/services/notifications/notify";

export async function POST() {
  try {
    const progress = getProgress();
    const levelInfo = getLevel(progress.totalXp);
    const today = new Date().toISOString().slice(0, 10);
    const activity = getDailyActivity(today);

    const result = getDailyQuests(levelInfo.level, activity, progress.currentStreak, today);

    if (!result.allCompleted) {
      return NextResponse.json({ error: "Not all quests completed" }, { status: 400 });
    }

    if (result.bonusClaimed) {
      return NextResponse.json({ error: "Bonus already claimed" }, { status: 400 });
    }

    // Award bonus XP
    addXP(QUEST_BONUS_XP);
    recordDailyActivity({ date: today, xpEarned: QUEST_BONUS_XP });

    // Mark bonus as claimed
    db.update(dailyActivity)
      .set({ questBonusClaimed: true })
      .where(eq(dailyActivity.date, today))
      .run();

    notifyQuestBonusClaimed(QUEST_BONUS_XP);

    return NextResponse.json({ bonusXP: QUEST_BONUS_XP, claimed: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
