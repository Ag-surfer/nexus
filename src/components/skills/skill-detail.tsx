"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, CheckCircle2, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SkillNode } from "./types";

const DOMAIN_CONFIG: Record<string, { label: string; color: string }> = {
  cs: { label: "Computer Science", color: "garden-gold" },
  infrastructure: { label: "Infrastructure", color: "garden-cyan" },
  security: { label: "Security", color: "garden-rose" },
  "ai-ml": { label: "AI / ML", color: "garden-violet" },
};

interface SkillDetailProps {
  node: SkillNode | null;
  onClose: () => void;
  className?: string;
}

function MasteryRing({ mastery, color }: { mastery: number; color: string }) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const dash = (mastery / 100) * circumference;

  return (
    <svg width="68" height="68" viewBox="0 0 68 68" className="shrink-0">
      <circle cx="34" cy="34" r={r} fill="none" stroke="var(--color-garden-bg-deep)" strokeWidth="5" />
      <motion.circle
        cx="34"
        cy="34"
        r={r}
        fill="none"
        stroke={`var(--color-${color})`}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference - dash }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        transform="rotate(-90 34 34)"
      />
      <text
        x="34"
        y="34"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="var(--color-garden-text)"
        fontSize="13"
        fontFamily="var(--font-mono)"
        fontWeight="700"
      >
        {mastery}%
      </text>
    </svg>
  );
}

export function SkillDetail({ node, onClose, className }: SkillDetailProps) {
  const config = node ? (DOMAIN_CONFIG[node.domain] ?? { label: node.domain, color: "garden-gold" }) : null;

  const StatusIcon = node?.status === "completed"
    ? CheckCircle2
    : node?.status === "in_progress"
    ? Clock
    : Lock;

  const statusLabel =
    node?.status === "completed" ? "Completed"
    : node?.status === "in_progress" ? "In Progress"
    : node?.status === "available" ? "Available"
    : "Locked";

  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          key={node.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          className={cn(
            "relative flex flex-col gap-5 rounded-2xl p-5 w-72 shrink-0",
            "bg-garden-surface/75 backdrop-blur-md",
            "border border-garden-border-subtle",
            className,
          )}
        >
          {/* Glow */}
          <div
            className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ backgroundColor: `var(--color-${config?.color ?? "garden-gold"})` }}
          />

          <div className="relative z-10 flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <span
                className={cn("font-sans text-[10px] uppercase tracking-wider font-medium")}
                style={{ color: `var(--color-${config?.color ?? "garden-gold"})` }}
              >
                {config?.label}
              </span>
              <h3 className="font-serif text-base font-semibold text-garden-text mt-0.5 leading-snug">
                {node.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-garden-gold/40"
              aria-label="Close detail panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mastery ring + status */}
          <div className="relative z-10 flex items-center gap-4">
            <MasteryRing mastery={node.mastery} color={config?.color ?? "garden-gold"} />
            <div>
              <p className="font-sans text-xs text-garden-text-muted uppercase tracking-wider">Mastery</p>
              <div className="flex items-center gap-1.5 mt-1">
                <StatusIcon className="h-3.5 w-3.5 text-garden-text-muted" />
                <span className="font-sans text-sm text-garden-text">{statusLabel}</span>
              </div>
              <p className="font-sans text-xs text-garden-text-muted mt-0.5 capitalize">{node.type}</p>
            </div>
          </div>

          {/* Objectives */}
          {node.objectives && node.objectives.length > 0 && (
            <div className="relative z-10">
              <p className="font-sans text-xs uppercase tracking-wider text-garden-text-muted mb-2">
                Objectives
              </p>
              <ul className="space-y-1.5">
                {node.objectives.slice(0, 4).map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-0.5 h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: `var(--color-${config?.color ?? "garden-gold"})` }}
                    />
                    <span className="font-sans text-xs text-garden-text-muted leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          {node.type === "lesson" && node.pathId && node.status !== "locked" && (
            <div className="relative z-10 mt-auto pt-2">
              <a
                href={`/learn/${node.pathId}`}
                className={cn(
                  "flex items-center justify-center gap-2 w-full rounded-xl py-2.5 px-4",
                  "font-sans text-sm font-medium transition-all duration-200",
                  "bg-garden-gold/10 border border-garden-gold/20",
                  "text-garden-gold hover:bg-garden-gold/20 hover:border-garden-gold/40",
                  "focus:outline-none focus:ring-2 focus:ring-garden-gold/40",
                )}
              >
                Go to lesson
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
