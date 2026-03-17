"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useCountUp } from "./use-count-up";
import type { LevelInfo } from "@/services/gamification/levels";

interface XPBarProps {
  levelInfo: LevelInfo;
  className?: string;
}

export function XPBar({ levelInfo, className }: XPBarProps) {
  const animatedXP = useCountUp(levelInfo.currentXP, { delay: 400 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, type: "spring", stiffness: 150 }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        "p-5",
        className,
      )}
    >
      {/* Background ambient */}
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-garden-gold/5 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            {/* Level badge */}
            <motion.div
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-garden-gold/15"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <span className="font-mono text-xs font-bold text-garden-gold">
                {levelInfo.level}
              </span>
            </motion.div>
            <span className="font-serif text-base font-semibold text-garden-text">
              {levelInfo.title}
            </span>
          </div>
          <span className="font-mono text-sm text-garden-text-muted tabular-nums">
            {animatedXP.toLocaleString()} / {levelInfo.nextLevelXP.toLocaleString()} XP
          </span>
        </div>

        {/* Progress bar */}
        <div className="relative h-3.5 w-full rounded-full bg-garden-bg-deep overflow-hidden">
          {/* Track shadow for depth */}
          <div className="absolute inset-0 rounded-full shadow-inner" style={{ boxShadow: "inset 0 1px 3px rgba(0,0,0,0.3)" }} />

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${levelInfo.progress}%` }}
            transition={{
              duration: 1.4,
              delay: 0.5,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="relative h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, var(--color-garden-green-dim), var(--color-garden-green), var(--color-garden-gold))",
              boxShadow: "0 0 16px var(--color-garden-gold-glow), 0 0 4px var(--color-garden-green)",
            }}
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
