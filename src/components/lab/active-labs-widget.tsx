"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical,
  Play,
  Clock,
  Trash2,
  ChevronsUp,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SessionTimer } from "./session-timer";

interface LabSessionInfo {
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

const domainConfig: Record<string, {
  label: string;
  color: string;
  bg: string;
  border: string;
  progressColor: string;
}> = {
  cs: {
    label: "CS",
    color: "text-garden-gold",
    bg: "bg-garden-gold-soft",
    border: "border-l-garden-gold",
    progressColor: "bg-garden-gold",
  },
  infrastructure: {
    label: "Infra",
    color: "text-garden-cyan",
    bg: "bg-garden-cyan/10",
    border: "border-l-garden-cyan",
    progressColor: "bg-garden-cyan",
  },
  security: {
    label: "Security",
    color: "text-garden-rose",
    bg: "bg-garden-rose/10",
    border: "border-l-garden-rose",
    progressColor: "bg-garden-rose",
  },
  "ai-ml": {
    label: "AI/ML",
    color: "text-garden-violet",
    bg: "bg-garden-violet/10",
    border: "border-l-garden-violet",
    progressColor: "bg-garden-violet",
  },
};

function getElapsedMinutes(startedAt: string): number {
  return Math.floor((Date.now() - new Date(startedAt).getTime()) / 60000);
}

function formatRelativeTime(startedAt: string): string {
  const mins = getElapsedMinutes(startedAt);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}

function getElapsedPercent(session: LabSessionInfo): number {
  const totalSecs = session.totalDurationMinutes * 60;
  const elapsed = totalSecs - session.timeRemainingSeconds;
  return Math.min(100, Math.max(0, (elapsed / totalSecs) * 100));
}

function isUrgent(timeRemainingSeconds: number): boolean {
  return timeRemainingSeconds <= 300;
}

// ─── Session Card ────────────────────────────────────────────────────────────

function SessionCard({
  session,
  index,
  onExtend,
  onTerminate,
}: {
  session: LabSessionInfo;
  index: number;
  onExtend: (id: string) => Promise<void>;
  onTerminate: (id: string) => Promise<void>;
}) {
  const domain = domainConfig[session.domain] ?? domainConfig.cs;
  const urgent = isUrgent(session.timeRemainingSeconds);
  const [extending, setExtending] = useState(false);
  const [terminating, setTerminating] = useState(false);
  const [confirmTerminate, setConfirmTerminate] = useState(false);
  const elapsedPct = getElapsedPercent(session);
  const maxExtensions = 3;
  const extendMaxed = session.extendedCount >= maxExtensions;

  async function handleExtend() {
    if (extendMaxed || extending) return;
    setExtending(true);
    try {
      await onExtend(session.id);
    } finally {
      setExtending(false);
    }
  }

  async function handleTerminate() {
    if (!confirmTerminate) {
      setConfirmTerminate(true);
      return;
    }
    setTerminating(true);
    try {
      await onTerminate(session.id);
    } finally {
      setTerminating(false);
      setConfirmTerminate(false);
    }
  }

  const portEntries = Object.entries(session.portMappings);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -2 }}
      className={cn(
        "relative overflow-hidden rounded-xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle border-l-4",
        domain.border,
        urgent
          ? "shadow-[0_0_0_1px_rgba(196,91,122,0.15)]"
          : "hover:border-t-garden-border hover:border-r-garden-border hover:border-b-garden-border",
        "transition-all duration-200",
      )}
    >
      {/* Urgent glow overlay */}
      {urgent && (
        <motion.div
          animate={{ opacity: [0.04, 0.1, 0.04] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-garden-rose pointer-events-none rounded-xl"
        />
      )}

      <div className="relative z-10 p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {/* Domain badge */}
              <span className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
                "font-mono text-[10px] uppercase tracking-wider",
                domain.bg,
                domain.color,
              )}>
                <FlaskConical className="h-2.5 w-2.5" />
                {domain.label}
              </span>
              {/* Running status dot */}
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-garden-green animate-pulse" />
                <span className="font-mono text-[10px] text-garden-green">running</span>
              </span>
            </div>
            <h3 className="font-serif text-base font-semibold text-garden-text leading-tight truncate">
              {session.title}
            </h3>
          </div>

          {/* Hero timer */}
          <div className="flex flex-col items-end shrink-0">
            <SessionTimer
              expiresAt={session.expiresAt}
              className="text-2xl tracking-tight"
            />
            <span className="font-sans text-[10px] text-garden-text-muted mt-0.5 uppercase tracking-wider">
              remaining
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${elapsedPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={cn("h-full rounded-full", domain.progressColor, urgent && "opacity-70")}
            />
          </div>
          <div className="flex justify-between mt-0.5">
            <span className="font-mono text-[10px] text-garden-text-faint">
              Started {formatRelativeTime(session.startedAt)}
            </span>
            <span className="font-mono text-[10px] text-garden-text-faint">
              {session.totalDurationMinutes}m total
            </span>
          </div>
        </div>

        {/* Port pills */}
        {portEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {portEntries.map(([containerPort, hostPort]) => (
              <a
                key={containerPort}
                href={`http://localhost:${hostPort}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex items-center gap-1 rounded-md px-2 py-1",
                  "bg-garden-cyan/10 border border-garden-cyan/20",
                  "font-mono text-[10px] text-garden-cyan",
                  "hover:bg-garden-cyan/15 hover:border-garden-cyan/35 transition-colors",
                )}
              >
                Port {containerPort}
                <span className="text-garden-text-faint">→</span>
                :{hostPort}
                <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
              </a>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Resume — primary CTA */}
          <Link
            href={`/labs/${session.templateId}`}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5",
              "bg-garden-green text-white font-sans text-xs font-medium",
              "hover:opacity-90 transition-opacity",
              "shadow-sm shadow-garden-green/20",
              "focus:outline-none focus:ring-2 focus:ring-garden-green/40",
            )}
          >
            <Play className="h-3 w-3" />
            Resume
          </Link>

          {/* Extend */}
          <button
            onClick={handleExtend}
            disabled={extendMaxed || extending}
            title={extendMaxed ? "Maximum extensions reached" : "Extend by 30 minutes"}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5",
              "border border-garden-border font-sans text-xs",
              "transition-colors duration-150",
              "focus:outline-none focus:ring-2 focus:ring-garden-gold/40",
              extendMaxed
                ? "text-garden-text-faint cursor-not-allowed opacity-50"
                : "text-garden-text-muted hover:text-garden-gold hover:border-garden-gold/30",
              extending && "opacity-50 cursor-wait",
            )}
          >
            <ChevronsUp className="h-3 w-3" />
            {extendMaxed
              ? `${maxExtensions}/${maxExtensions} used`
              : extending
              ? "Extending..."
              : "+30m"}
          </button>

          {/* Terminate */}
          <AnimatePresence mode="wait">
            {confirmTerminate ? (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1.5"
              >
                <span className="font-sans text-[10px] text-garden-rose">Terminate?</span>
                <button
                  onClick={handleTerminate}
                  disabled={terminating}
                  className={cn(
                    "rounded-md px-2 py-1 font-sans text-xs font-medium",
                    "bg-garden-rose/15 text-garden-rose border border-garden-rose/30",
                    "hover:bg-garden-rose/25 transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-garden-rose/40",
                    terminating && "opacity-50",
                  )}
                >
                  {terminating ? "..." : "Yes"}
                </button>
                <button
                  onClick={() => setConfirmTerminate(false)}
                  className="rounded-md px-2 py-1 font-sans text-xs text-garden-text-muted hover:text-garden-text transition-colors focus:outline-none"
                >
                  No
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="terminate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setConfirmTerminate(true)}
                className={cn(
                  "flex items-center gap-1 rounded-lg px-2 py-1.5",
                  "font-sans text-xs text-garden-text-faint",
                  "hover:text-garden-rose hover:bg-garden-rose/8 transition-colors duration-150",
                  "focus:outline-none focus:ring-2 focus:ring-garden-rose/30",
                  "ml-auto",
                )}
              >
                <Trash2 className="h-3 w-3" />
                Terminate
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-garden-surface-raised mb-3">
        <FlaskConical className="h-6 w-6 text-garden-text-faint" />
      </div>
      <p className="font-serif text-sm text-garden-text-muted mb-1">No active labs</p>
      <p className="font-sans text-xs text-garden-text-faint max-w-[200px]">
        Start one from the Labs catalog or kick off a lesson.
      </p>
    </div>
  );
}

// ─── Active Labs Widget ──────────────────────────────────────────────────────

export interface ActiveLabsWidgetProps {
  className?: string;
}

const POLL_INTERVAL_MS = 30_000;

export function ActiveLabsWidget({ className }: ActiveLabsWidgetProps) {
  const [sessions, setSessions] = useState<LabSessionInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/labs/active");
      if (!res.ok) return;
      const data = (await res.json()) as { sessions: LabSessionInfo[] } | LabSessionInfo[];
      // API returns { sessions: [...] } wrapper
      const list = Array.isArray(data) ? data : data.sessions ?? [];
      setSessions(list);
    } catch {
      // Silently keep previous state on network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
    const timer = setInterval(fetchSessions, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchSessions]);

  async function handleExtend(id: string) {
    await fetch(`/api/labs/${id}/extend`, { method: "POST" });
    await fetchSessions();
  }

  async function handleTerminate(id: string) {
    await fetch(`/api/labs/${id}/terminate`, { method: "POST" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }

  const hasUrgent = sessions.some((s) => isUrgent(s.timeRemainingSeconds));

  // After the first fetch completes, hide entirely when no sessions are running
  if (!loading && sessions.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        hasUrgent && "border-garden-rose/20",
        "transition-colors duration-500",
        className,
      )}
    >
      {/* Subtle glow orb */}
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-garden-gold-soft blur-3xl pointer-events-none" />

      <div className="relative z-10 p-5">
        {/* Widget header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-garden-green-soft">
              <FlaskConical className="h-3.5 w-3.5 text-garden-green" />
            </div>
            <h2 className="font-serif text-base font-semibold text-garden-text">
              Active Labs
            </h2>
          </div>

          {sessions.length > 0 && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5",
                "font-mono text-[10px] font-semibold",
                hasUrgent
                  ? "bg-garden-rose/15 text-garden-rose"
                  : "bg-garden-green-soft text-garden-green",
              )}
            >
              {sessions.length}
            </motion.span>
          )}

          {loading && (
            <span className="font-mono text-[10px] text-garden-text-faint animate-pulse">
              <Clock className="h-3 w-3 inline-block mr-1" />
              refreshing
            </span>
          )}
        </div>

        {/* Session list */}
        {loading && sessions.length === 0 ? (
          <SkeletonLoader />
        ) : sessions.length === 0 ? (
          <EmptyState />
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {sessions.map((session, i) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  index={i}
                  onExtend={handleExtend}
                  onTerminate={handleTerminate}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function SkeletonLoader() {
  return (
    <div className="space-y-3">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="rounded-xl border-l-4 border-garden-border-subtle border border-garden-border-subtle p-4 animate-pulse"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="space-y-2 flex-1">
              <div className="h-3 w-16 rounded-full bg-garden-surface-raised" />
              <div className="h-4 w-48 rounded-full bg-garden-surface-raised" />
            </div>
            <div className="h-8 w-16 rounded-lg bg-garden-surface-raised" />
          </div>
          <div className="h-1.5 w-full rounded-full bg-garden-surface-raised mb-3" />
          <div className="flex gap-2">
            <div className="h-7 w-20 rounded-lg bg-garden-surface-raised" />
            <div className="h-7 w-16 rounded-lg bg-garden-surface-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
