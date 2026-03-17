import { desc, eq, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { challengeRecords, type NewChallengeRecord, type ChallengeRecord } from "../schema";

type ChallengeMode = "sprint" | "marathon" | "blitz";

export function saveChallengeRecord(
  record: Omit<NewChallengeRecord, "id" | "completedAt">,
): ChallengeRecord {
  const id = uuid();
  db.insert(challengeRecords).values({ ...record, id }).run();
  return db.select().from(challengeRecords).where(eq(challengeRecords.id, id)).get()!;
}

export function getPersonalBests(): Record<ChallengeMode, number> {
  const rows = db
    .select({
      mode: challengeRecords.mode,
      best: sql<number>`max(${challengeRecords.score})`,
    })
    .from(challengeRecords)
    .groupBy(challengeRecords.mode)
    .all();

  const bests: Record<ChallengeMode, number> = { sprint: 0, marathon: 0, blitz: 0 };
  for (const row of rows) {
    const mode = row.mode as ChallengeMode;
    if (mode in bests) bests[mode] = row.best ?? 0;
  }
  return bests;
}

export function getRecentChallenges(limit = 10): ChallengeRecord[] {
  return db
    .select()
    .from(challengeRecords)
    .orderBy(desc(challengeRecords.completedAt))
    .limit(limit)
    .all();
}
