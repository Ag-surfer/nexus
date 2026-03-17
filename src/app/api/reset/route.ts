import { NextResponse } from "next/server";
import { db } from "@/services/db";
import {
  learningPaths,
  lessons,
  labSessions,
  progress,
  dailyActivity,
  achievements,
  tutorMessages,
  agentActivity,
  notes,
  gardenPlants,
} from "@/services/db/schema";

export async function POST() {
  try {
    // Delete all data in dependency order (child tables first)
    db.delete(tutorMessages).run();
    db.delete(labSessions).run();
    db.delete(lessons).run();
    db.delete(gardenPlants).run();
    db.delete(learningPaths).run();
    db.delete(dailyActivity).run();
    db.delete(achievements).run();
    db.delete(notes).run();
    db.delete(agentActivity).run();
    db.delete(progress).run();

    // Re-seed the default progress row
    db.insert(progress)
      .values({
        id: "default",
        totalXp: 0,
        currentLevel: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalLessonsCompleted: 0,
        totalLabsCompleted: 0,
        totalHours: 0,
      })
      .run();

    return NextResponse.json({ success: true, message: "All data has been reset." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
