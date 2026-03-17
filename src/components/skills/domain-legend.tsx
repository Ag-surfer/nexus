"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { DomainColumn } from "./types";

interface DomainLegendProps {
  columns: DomainColumn[];
  totalSkills: number;
  masteredCount: number;
  inProgressCount: number;
  className?: string;
}

export function DomainLegend({
  columns,
  totalSkills,
  masteredCount,
  inProgressCount,
  className,
}: DomainLegendProps) {
  const lockedCount = totalSkills - masteredCount - inProgressCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "flex flex-col gap-4 rounded-2xl p-4",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        className,
      )}
    >
      {/* Domain chips */}
      <div className="flex flex-wrap gap-3">
        {columns.map((col, i) => {
          const lessonCount = col.paths.reduce((sum, p) => sum + p.nodes.length, 0);
          return (
            <motion.div
              key={col.domain}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 280, damping: 22 }}
              className="flex items-center gap-2 rounded-full px-3 py-1.5 border border-garden-border-subtle bg-garden-bg-deep/60"
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: `var(--color-${col.color})` }}
              />
              <span className="font-sans text-xs font-medium text-garden-text">
                {col.emoji} {col.label}
              </span>
              <span className="font-mono text-[10px] text-garden-text-muted">
                {lessonCount}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Mastery key */}
      <div className="flex flex-wrap items-center gap-4 border-t border-garden-border-subtle pt-3">
        <span className="font-sans text-xs uppercase tracking-wider text-garden-text-muted">
          Mastery key
        </span>
        <div className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-garden-text-muted" strokeDasharray="3 2" />
          </svg>
          <span className="font-sans text-xs text-garden-text-muted">Locked ({lockedCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="6" fill="none" stroke="var(--color-garden-gold)" strokeWidth="1.5" />
            <path d="M7 1 A6 6 0 0 1 7 13" fill="var(--color-garden-gold)" opacity="0.35" />
          </svg>
          <span className="font-sans text-xs text-garden-text-muted">In Progress ({inProgressCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="6" fill="var(--color-garden-green)" opacity="0.8" />
            <path d="M4 7 l2 2 l4-4" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-sans text-xs text-garden-text-muted">Completed ({masteredCount})</span>
        </div>
      </div>
    </motion.div>
  );
}
