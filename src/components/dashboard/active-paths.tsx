"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sprout, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PathData {
  id: string;
  title: string;
  domain: string;
  lessonsCompleted: number;
  totalLessons: number;
  status: string;
}

interface ActivePathsProps {
  paths: PathData[];
  className?: string;
}

const domainConfig: Record<string, { dot: string; bar: string; badge: string; circle: string; emoji: string; label: string }> = {
  cs: {
    dot: "bg-garden-gold",
    bar: "from-garden-gold/70 to-garden-gold",
    badge: "bg-garden-gold/10 text-garden-gold border-garden-gold/20",
    circle: "bg-garden-gold/15 border-garden-gold/25",
    emoji: "💻",
    label: "CS",
  },
  infrastructure: {
    dot: "bg-garden-cyan",
    bar: "from-garden-cyan/70 to-garden-cyan",
    badge: "bg-garden-cyan/10 text-garden-cyan border-garden-cyan/20",
    circle: "bg-garden-cyan/15 border-garden-cyan/25",
    emoji: "🔧",
    label: "Infra",
  },
  security: {
    dot: "bg-garden-rose",
    bar: "from-garden-rose/70 to-garden-rose",
    badge: "bg-garden-rose/10 text-garden-rose border-garden-rose/20",
    circle: "bg-garden-rose/15 border-garden-rose/25",
    emoji: "🔐",
    label: "Sec",
  },
  "ai-ml": {
    dot: "bg-garden-violet",
    bar: "from-garden-violet/70 to-garden-violet",
    badge: "bg-garden-violet/10 text-garden-violet border-garden-violet/20",
    circle: "bg-garden-violet/15 border-garden-violet/25",
    emoji: "🤖",
    label: "AI/ML",
  },
};

const fallbackDomain = {
  dot: "bg-garden-green",
  bar: "from-garden-green/70 to-garden-green",
  badge: "bg-garden-green/10 text-garden-green border-garden-green/20",
  circle: "bg-garden-green/15 border-garden-green/25",
  emoji: "🌿",
  label: "Learn",
};

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -14 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

export function ActivePaths({ paths, className }: ActivePathsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className={cn(
        "rounded-2xl bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        "p-6",
        className
      )}
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-lg font-semibold text-garden-text">
          Active Paths
        </h2>
        {paths.length > 0 && (
          <span className="font-mono text-xs text-garden-text-muted bg-garden-surface-hover px-2.5 py-1 rounded-full">
            {paths.length} active
          </span>
        )}
      </div>

      {paths.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-garden-gold/10">
            <Sprout className="h-7 w-7 text-garden-gold/60" />
          </div>
          <div>
            <p className="font-serif text-base text-garden-text mb-1">
              Your garden is quiet
            </p>
            <p className="font-sans text-sm text-garden-text-muted max-w-xs">
              Every journey starts with one seed. What would you like to learn?
            </p>
          </div>
        </div>
      ) : (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {paths.map((path) => {
            const pct = path.totalLessons > 0
              ? (path.lessonsCompleted / path.totalLessons) * 100
              : 0;
            const cfg = domainConfig[path.domain] ?? fallbackDomain;

            return (
              <motion.li key={path.id} variants={itemVariants}>
                <div
                  className={cn(
                    "group flex items-center gap-4 rounded-xl p-4",
                    "bg-garden-surface-hover/50 hover:bg-garden-surface-hover",
                    "border border-garden-border-subtle hover:border-garden-gold/20",
                    "transition-all duration-200",
                    "hover-elastic"
                  )}
                >
                  {/* Domain circle */}
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-xl",
                      cfg.circle
                    )}
                  >
                    {cfg.emoji}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <p className="font-sans text-sm font-semibold text-garden-text truncate">
                        {path.title}
                      </p>
                      <span
                        className={cn(
                          "shrink-0 font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border",
                          cfg.badge
                        )}
                      >
                        {path.lessonsCompleted}/{path.totalLessons} lessons
                      </span>
                    </div>

                    {/* Progress bar — thicker, gradient */}
                    <div className="h-2.5 w-full rounded-full bg-garden-bg-deep overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.2, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className={cn("h-full rounded-full bg-gradient-to-r", cfg.bar)}
                      />
                    </div>
                    <p className="font-mono text-[11px] text-garden-text-muted mt-1">
                      {Math.round(pct)}% complete
                    </p>
                  </div>

                  {/* Continue button */}
                  <Link
                    href={`/learn/${path.id}`}
                    className={cn(
                      "btn-chunky shrink-0",
                      "flex items-center gap-1.5 rounded-xl px-4 py-2",
                      "bg-garden-gold text-garden-bg-deep",
                      "font-sans text-xs font-bold",
                      "border-b-[3px] border-black/25",
                      "hover:bg-garden-gold/90 transition-colors duration-150",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/50"
                    )}
                  >
                    Continue
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </motion.div>
  );
}
