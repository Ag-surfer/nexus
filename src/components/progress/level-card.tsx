"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LevelInfo } from "@/services/gamification/levels";

interface LevelCardProps {
  levelInfo: LevelInfo;
  totalXp: number;
}

export function LevelCard({ levelInfo, totalXp }: LevelCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-6",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-garden-gold-soft blur-3xl pointer-events-none" />

      <div className="relative z-10 flex items-center gap-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-garden-gold-soft"
        >
          <span className="font-mono text-3xl font-bold text-garden-gold">{levelInfo.level}</span>
        </motion.div>

        <div className="flex-1 min-w-0">
          <h2 className="font-serif text-2xl font-bold text-garden-text">{levelInfo.title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-sm text-garden-text-muted">
              {totalXp.toLocaleString()} XP
            </span>
            <span className="text-garden-text-faint">·</span>
            <span className="font-mono text-sm text-garden-text-muted">
              {levelInfo.nextLevelXP.toLocaleString()} to next level
            </span>
          </div>

          <div className="mt-3 h-3 w-full rounded-full bg-garden-bg-deep overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.progress}%` }}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, var(--color-garden-green-dim), var(--color-garden-gold))",
                boxShadow: "0 0 14px var(--color-garden-gold-glow)",
              }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
