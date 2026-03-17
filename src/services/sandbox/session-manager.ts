/**
 * session-manager.ts
 *
 * Central orchestrator for persistent lab sessions. Pure service — no AI calls.
 * Same input → same output (modulo time-based expiry math).
 */

import { v4 as uuid } from "uuid";
import { getLabTemplate } from "./templates";
import { createContainer, destroyContainer } from "./container";
import {
  createLabSession,
  getLabByTemplate,
  getLabSessionById,
  getActiveLabSessions,
  getExpiredSessions,
  extendLabSession,
  heartbeatLabSession,
  updateLabStatus,
} from "../db/queries/labs";
import type { LabSession } from "../db/schema";

// ---------- Public types ----------

export interface LabSessionInfo {
  id: string;
  templateId: string;
  domain: string;
  title: string;
  containerId: string;
  status: string;
  portMappings: Record<string, number>;
  startedAt: string;
  expiresAt: string;
  totalDurationMinutes: number;
  extendedCount: number;
  timeRemainingSeconds: number;
}

// Maximum concurrent running sessions the single user can own.
const MAX_CONCURRENT_SESSIONS = 3;

// Default session length in minutes.
const DEFAULT_DURATION_MINUTES = 60;

// ---------- Internal helpers ----------

function toSessionInfo(session: LabSession): LabSessionInfo {
  const now = Date.now();
  const expiry = session.expiresAt ? new Date(session.expiresAt).getTime() : now + 1;
  const timeRemainingSeconds = Math.max(0, Math.round((expiry - now) / 1000));

  return {
    id: session.id,
    templateId: session.templateId ?? "",
    domain: session.domain ?? "",
    title: session.title ?? session.templateId ?? "Lab Session",
    containerId: session.containerId ?? "",
    status: session.containerStatus,
    portMappings: (session.portMappings as Record<string, number>) ?? {},
    startedAt: session.startedAt ?? new Date().toISOString(),
    expiresAt: session.expiresAt ?? new Date(now + DEFAULT_DURATION_MINUTES * 60_000).toISOString(),
    totalDurationMinutes: session.totalDurationMinutes,
    extendedCount: session.extendedCount,
    timeRemainingSeconds,
  };
}

function enforceSessionLimit(): void {
  const active = getActiveLabSessions();
  if (active.length >= MAX_CONCURRENT_SESSIONS) {
    throw new Error(
      `Maximum of ${MAX_CONCURRENT_SESSIONS} concurrent lab sessions reached. ` +
      `Terminate an existing session before starting a new one.`,
    );
  }
}

// ---------- Public API ----------

/**
 * Start a new lab session for the given template, or resume the existing
 * running session for that template (deduplication).
 *
 * Throws if the template is not found or if the concurrent-session limit is
 * exceeded and no existing session can be resumed.
 */
export async function startOrResumeSession(
  templateId: string,
  lessonId?: string,
): Promise<LabSessionInfo> {
  // Check for an already-running session for this template first.
  const existing = getLabByTemplate(templateId);
  if (existing) {
    const info = toSessionInfo(existing);
    // Only resume if the session is still within its expiry window.
    if (info.timeRemainingSeconds > 0) {
      heartbeatLabSession(existing.id);
      return { ...info, timeRemainingSeconds: info.timeRemainingSeconds };
    }
    // Expired but not yet cleaned — fall through to create a fresh one.
  }

  // Enforce the concurrent-sessions cap.
  enforceSessionLimit();

  const template = getLabTemplate(templateId);
  if (!template) {
    throw new Error(`Lab template "${templateId}" not found.`);
  }

  const sessionId = uuid();
  const container = createContainer(template, sessionId);

  if (container.status === "error") {
    throw new Error(`Container creation failed: ${container.error ?? "unknown error"}`);
  }

  const expiresAt = new Date(
    Date.now() + DEFAULT_DURATION_MINUTES * 60_000,
  ).toISOString();

  // lessonId may be undefined for standalone (dashboard-launched) sessions.
  // The schema column is nullable so passing undefined is fine.
  const effectiveLessonId = lessonId && !lessonId.startsWith("standalone-")
    ? lessonId
    : undefined;

  const session = createLabSession({
    id: sessionId,
    lessonId: effectiveLessonId,
    containerId: container.id,
    containerStatus: container.status,
    portMappings: container.portMappings,
    templateId,
    domain: template.domain,
    title: template.name,
    expiresAt,
    totalDurationMinutes: DEFAULT_DURATION_MINUTES,
    extendedCount: 0,
  });

  return toSessionInfo(session);
}

/**
 * Returns all currently active (running + not expired) sessions with their
 * computed time-remaining values.
 */
export function getActiveSessions(): LabSessionInfo[] {
  return getActiveLabSessions().map(toSessionInfo);
}

/**
 * Extend a session by 30 minutes. Max 3 extensions per session.
 * Throws if the session does not exist or the extension limit is reached.
 */
export function extendSession(sessionId: string): LabSessionInfo {
  const updated = extendLabSession(sessionId, 30);
  if (!updated) {
    const session = getLabSessionById(sessionId);
    if (!session) throw new Error(`Session "${sessionId}" not found.`);
    throw new Error(`Session "${sessionId}" has already been extended the maximum number of times (3).`);
  }
  return toSessionInfo(updated);
}

/**
 * Record a heartbeat to refresh lastActivityAt, preventing premature cleanup.
 */
export function recordHeartbeat(sessionId: string): void {
  heartbeatLabSession(sessionId);
}

/**
 * Destroy all expired sessions — stop their containers and mark DB rows as
 * "stopped". Returns the count of sessions cleaned up.
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const expired = getExpiredSessions();
  let cleaned = 0;

  for (const session of expired) {
    try {
      if (session.containerId) {
        destroyContainer(session.containerId);
      }
      updateLabStatus(session.id, "stopped");
      cleaned++;
    } catch {
      // Best-effort: log but continue cleaning remaining sessions.
      updateLabStatus(session.id, "stopped");
      cleaned++;
    }
  }

  return cleaned;
}

/**
 * Immediately terminate a running session, destroying its container.
 */
export async function terminateSession(sessionId: string): Promise<void> {
  const session = getLabSessionById(sessionId);
  if (!session) throw new Error(`Session "${sessionId}" not found.`);

  if (session.containerId) {
    destroyContainer(session.containerId);
  }
  updateLabStatus(session.id, "stopped");
}
