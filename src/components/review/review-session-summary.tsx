"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Trophy, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { emitConfetti } from "@/lib/events";

interface ReviewSessionSummaryProps {
  results: { quality: number; xpEarned: number }[];
  totalCards: number;
  achievements: { id: string; title: string; icon: string; rarity: string }[];
  className?: string;
}

export function ReviewSessionSummary({
  results,
  totalCards,
  achievements,
  className,
}: ReviewSessionSummaryProps) {
  const correct = results.filter((r) => r.quality >= 3).length;
  const totalXP = results.reduce((sum, r) => sum + r.xpEarned, 0);
  const scorePercent = totalCards > 0 ? Math.round((correct / totalCards) * 100) : 0;

  useEffect(() => {
    if (scorePercent >= 80) {
      emitConfetti();
    }
  }, [scorePercent]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 25 }}
      className={cn(
        "w-full max-w-sm mx-auto rounded-2xl p-6",
        "bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle",
        "text-center",
        className,
      )}
    >
      {/* Score circle */}
      <div className="relative w-24 h-24 mx-auto mb-4">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48" cy="48" r="40"
            fill="none"
            stroke="var(--color-garden-bg)"
            strokeWidth="6"
          />
          <motion.circle
            cx="48" cy="48" r="40"
            fill="none"
            stroke="var(--color-garden-gold)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 40}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - scorePercent / 100) }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold text-garden-text">{correct}</span>
          <span className="font-mono text-[10px] text-garden-text-muted">/ {totalCards}</span>
        </div>
      </div>

      <h2 className="font-serif text-xl font-bold text-garden-text mb-1">
        Review Complete!
      </h2>
      <p className="text-sm text-garden-text-muted mb-4">
        {scorePercent >= 80 ? "Excellent recall!" : scorePercent >= 50 ? "Good work, keep practicing!" : "Keep at it, you'll get there!"}
      </p>

      {/* XP earned */}
      {totalXP > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-center gap-1 text-garden-gold mb-4"
        >
          <Sparkles className="h-4 w-4" />
          <span className="font-mono text-lg font-bold">+{totalXP} XP</span>
        </motion.div>
      )}

      {/* Achievement unlocks */}
      {achievements.length > 0 && (
        <div className="space-y-2 mb-4">
          {achievements.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-center gap-2 justify-center"
            >
              <Trophy className="h-4 w-4 text-garden-gold" />
              <span className="text-sm text-garden-text">{a.title}</span>
              <span className="font-mono text-[10px] text-garden-text-muted uppercase">{a.rarity}</span>
            </motion.div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-4">
        <Link
          href="/"
          className={cn(
            "flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5",
            "bg-garden-surface border border-garden-border-subtle",
            "text-sm font-medium text-garden-text-muted",
            "hover:text-garden-text hover:border-garden-border transition-colors",
          )}
        >
          Dashboard
        </Link>
        <Link
          href="/review"
          className={cn(
            "flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5",
            "bg-garden-gold text-garden-bg text-sm font-medium",
            "hover:bg-garden-gold-dim transition-colors",
          )}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Review More
        </Link>
      </div>
    </motion.div>
  );
}
