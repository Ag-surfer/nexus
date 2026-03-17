import { eq, desc, lte, and } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { labSessions, type LabSession, type NewLabSession } from "../schema";

// ---------- Create ----------

export function createLabSession(data: Omit<NewLabSession, "id"> & { id?: string }): LabSession {
  const id = data.id ?? uuid();
  db.insert(labSessions).values({ ...data, id }).run();
  return db.select().from(labSessions).where(eq(labSessions.id, id)).get()!;
}

// ---------- Read ----------

export function getLabSessionById(id: string): LabSession | null {
  return db.select().from(labSessions).where(eq(labSessions.id, id)).get() ?? null;
}

export function getLabByLesson(lessonId: string): LabSession | null {
  return (
    db
      .select()
      .from(labSessions)
      .where(eq(labSessions.lessonId, lessonId))
      .orderBy(desc(labSessions.startedAt))
      .get() ?? null
  );
}

/**
 * Find the most recent running session for the given template, regardless of
 * expiry. The caller (session-manager) is responsible for checking
 * timeRemainingSeconds before treating the session as resumable.
 */
export function getLabByTemplate(templateId: string): LabSession | null {
  return (
    db
      .select()
      .from(labSessions)
      .where(
        and(
          eq(labSessions.templateId, templateId),
          eq(labSessions.containerStatus, "running"),
        ),
      )
      .orderBy(desc(labSessions.startedAt))
      .get() ?? null
  );
}

export function getRunningLabs(): LabSession[] {
  return db
    .select()
    .from(labSessions)
    .where(eq(labSessions.containerStatus, "running"))
    .all();
}

/**
 * Returns all sessions that are "running" and whose expiresAt is still in the
 * future. Sessions without an expiresAt are included (legacy rows).
 */
export function getActiveLabSessions(): LabSession[] {
  const now = new Date().toISOString();
  return db
    .select()
    .from(labSessions)
    .where(eq(labSessions.containerStatus, "running"))
    .orderBy(desc(labSessions.startedAt))
    .all()
    .filter((s) => !s.expiresAt || s.expiresAt > now);
}

/**
 * Returns all sessions that are "running" but whose expiresAt has passed.
 */
export function getExpiredSessions(): LabSession[] {
  const now = new Date().toISOString();
  return db
    .select()
    .from(labSessions)
    .where(
      and(
        eq(labSessions.containerStatus, "running"),
        lte(labSessions.expiresAt, now),
      ),
    )
    .all();
}

// ---------- Update ----------

export function updateLabStatus(sessionId: string, status: string, result?: unknown): void {
  const updates: Record<string, unknown> = {
    containerStatus: status,
    lastActivityAt: new Date().toISOString(),
  };
  if (result !== undefined) {
    updates.validationResult = result;
  }
  if (status === "completed" || status === "stopped") {
    updates.completedAt = new Date().toISOString();
  }
  db.update(labSessions).set(updates).where(eq(labSessions.id, sessionId)).run();
}

export function heartbeatLabSession(id: string): void {
  db.update(labSessions)
    .set({ lastActivityAt: new Date().toISOString() })
    .where(eq(labSessions.id, id))
    .run();
}

/**
 * Extends a session by the given number of minutes (default 30).
 * Returns null if the session does not exist or has already been extended 3 times.
 */
export function extendLabSession(id: string, minutes: number = 30): LabSession | null {
  const session = getLabSessionById(id);
  if (!session) return null;
  if (session.extendedCount >= 3) return null;

  const base = session.expiresAt ? new Date(session.expiresAt) : new Date();
  base.setMinutes(base.getMinutes() + minutes);

  db.update(labSessions)
    .set({
      expiresAt: base.toISOString(),
      extendedCount: sql`${labSessions.extendedCount} + 1`,
      lastActivityAt: new Date().toISOString(),
    })
    .where(eq(labSessions.id, id))
    .run();

  return getLabSessionById(id);
}

/**
 * Marks a session as completed and stores the final validation result.
 */
export function completeLabSession(id: string, validationResult: unknown): LabSession {
  const now = new Date().toISOString();
  db.update(labSessions)
    .set({
      containerStatus: "completed",
      completedAt: now,
      lastActivityAt: now,
      validationResult: validationResult as Record<string, unknown>,
    })
    .where(eq(labSessions.id, id))
    .run();

  return getLabSessionById(id)!;
}
