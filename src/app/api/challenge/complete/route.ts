import { NextResponse } from "next/server";
import { saveChallengeRecord, getPersonalBests } from "@/services/db/queries/challenges";
import { addXP, updateStreak, recordDailyActivity } from "@/services/db/queries/progress";

interface CompleteBody {
  mode: "sprint" | "marathon" | "blitz";
  score: number;
  cardsCompleted: number;
  maxCombo: number;
  accuracy: number;
  xpEarned: number;
  durationSeconds: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CompleteBody;
    const { mode, score, cardsCompleted, maxCombo, accuracy, xpEarned, durationSeconds } = body;

    if (!["sprint", "marathon", "blitz"].includes(mode)) {
      return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
    }

    // Snapshot personal bests BEFORE saving this record to detect improvement
    const prevBests = getPersonalBests();
    const prevBest = prevBests[mode] ?? 0;

    const record = saveChallengeRecord({ mode, score, cardsCompleted, maxCombo, accuracy, xpEarned, durationSeconds });

    if (xpEarned > 0) {
      const today = new Date().toISOString().slice(0, 10);
      addXP(xpEarned);
      updateStreak(today);
      recordDailyActivity({ date: today, xpEarned });
    }

    const isPersonalBest = score > prevBest;

    return NextResponse.json({ record, isPersonalBest });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
