"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const domainConfig: Record<string, { bar: string; badge: string; glow: string; label: string }> = {
  cs: {
    bar: "bg-garden-gold",
    badge: "text-garden-gold bg-garden-gold-soft border-garden-gold/25",
    glow: "from-garden-gold/8",
    label: "Computer Science",
  },
  infrastructure: {
    bar: "bg-garden-cyan",
    badge: "text-garden-cyan bg-garden-cyan/10 border-garden-cyan/25",
    glow: "from-garden-cyan/8",
    label: "Infrastructure",
  },
  security: {
    bar: "bg-garden-rose",
    badge: "text-garden-rose bg-garden-rose/10 border-garden-rose/25",
    glow: "from-garden-rose/8",
    label: "Security",
  },
  "ai-ml": {
    bar: "bg-garden-violet",
    badge: "text-garden-violet bg-garden-violet/10 border-garden-violet/25",
    glow: "from-garden-violet/8",
    label: "AI / ML",
  },
};

interface LessonHeaderProps {
  pathTitle: string;
  domain: string;
  completed: number;
  total: number;
  className?: string;
}

const RING_R = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_R;

export function LessonHeader({
  pathTitle,
  domain,
  completed,
  total,
  className,
}: LessonHeaderProps) {
  const progress = total > 0 ? completed / total : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const config = domainConfig[domain] ?? domainConfig.cs;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-gradient-to-r from-garden-surface to-garden-surface/60",
        "border border-garden-border-subtle",
        className,
      )}
    >
      {/* Gradient tint from domain color */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-r to-transparent pointer-events-none",
          config.glow,
        )}
      />

      <div className="relative z-10 px-5 py-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 mb-3">
          <Link
            href="/learn"
            className={cn(
              "flex items-center gap-1.5 text-garden-text-muted hover:text-garden-text",
              "transition-colors duration-150 rounded-lg px-2 py-1 -ml-2",
              "hover:bg-garden-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/40",
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="font-sans text-xs">Learn</span>
          </Link>
          <ChevronRight className="h-3 w-3 text-garden-text-faint" />
          <span className="font-sans text-xs text-garden-text-muted truncate max-w-[200px]">
            {pathTitle}
          </span>
        </div>

        {/* Title row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-serif text-xl font-bold text-garden-text truncate">
              {pathTitle}
            </h1>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                config.badge,
              )}
            >
              {config.label}
            </span>
          </div>

          {/* Circular progress ring + fraction */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right">
              <div className="font-mono text-sm font-semibold text-garden-text">
                {completed}
                <span className="text-garden-text-faint">/{total}</span>
              </div>
              <div className="font-sans text-[10px] text-garden-text-muted uppercase tracking-wider">
                complete
              </div>
            </div>

            {/* SVG ring */}
            <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90">
              {/* Track */}
              <circle
                cx="20"
                cy="20"
                r={RING_R}
                fill="none"
                strokeWidth="3"
                className="stroke-garden-border-subtle"
              />
              {/* Progress */}
              <motion.circle
                cx="20"
                cy="20"
                r={RING_R}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
                className={cn("transition-colors", config.bar.replace("bg-", "stroke-"))}
              />
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
