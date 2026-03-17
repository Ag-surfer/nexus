"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star, RotateCcw, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { emitXPGain, emitRefreshSidebar, emitConfetti } from "@/lib/events";

type ChallengeMode = "sprint" | "marathon" | "blitz";

const MODE_COLOR: Record<ChallengeMode, string> = {
  sprint: "text-garden-gold",
  marathon: "text-garden-cyan",
  blitz: "text-garden-rose",
};
const MODE_LABEL: Record<ChallengeMode, string> = {
  sprint: "Sprint",
  marathon: "Marathon",
  blitz: "Blitz",
};

function getStars(score: number, mode: ChallengeMode): number {
  const thresholds: Record<ChallengeMode, [number, number]> = {
    sprint: [80, 160],
    marathon: [200, 400],
    blitz: [40, 80],
  };
  const [two, three] = thresholds[mode];
  if (score >= three) return 3;
  if (score >= two) return 2;
  if (score > 0) return 1;
  return 0;
}

function useCountUp(target: number, duration = 1200): number {
  const [value, setValue] = useState(0);
  const raf = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return value;
}

interface SessionResult {
  score: number;
  cardsCompleted: number;
  maxCombo: number;
  accuracy: number;
  xpEarned: number;
  durationSeconds: number;
  isPersonalBest: boolean;
}

interface ChallengeResultsProps {
  mode: ChallengeMode;
  result: SessionResult;
  onPlayAgain: () => void;
  onDashboard: () => void;
  className?: string;
}

export function ChallengeResults({ mode, result, onPlayAgain, onDashboard, className }: ChallengeResultsProps) {
  const animatedScore = useCountUp(result.score, 1200);
  const stars = getStars(result.score, mode);
  const emitted = useRef(false);

  useEffect(() => {
    if (emitted.current) return;
    emitted.current = true;
    const t = setTimeout(() => {
      if (result.xpEarned > 0) {
        emitXPGain(result.xpEarned);
        emitRefreshSidebar();
      }
      emitConfetti();
    }, 600);
    return () => clearTimeout(t);
  }, [result.xpEarned]);

  const stats = [
    { label: "Cards", value: result.cardsCompleted.toString() },
    { label: "Max Combo", value: `${result.maxCombo}x` },
    { label: "Accuracy", value: `${result.accuracy}%` },
    { label: "XP Earned", value: `+${result.xpEarned}` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn("max-w-md mx-auto py-8 flex flex-col gap-6", className)}
    >
      {/* Header */}
      <div className="text-center">
        <p className={cn("font-sans text-xs uppercase tracking-widest mb-1", MODE_COLOR[mode])}>
          {MODE_LABEL[mode]} Complete
        </p>
        <h2 className="font-serif text-3xl font-bold text-garden-text">Results</h2>
      </div>

      {/* Score + stars */}
      <div className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-8 text-center">
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-garden-gold/5 blur-3xl pointer-events-none" />

        <p className={cn("font-mono text-6xl font-bold tabular-nums mb-4", MODE_COLOR[mode])}>
          {animatedScore.toLocaleString()}
        </p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <motion.div
              key={s}
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: s <= stars ? 1 : 0.6, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.6 + s * 0.12 }}
            >
              <Star
                className={cn("h-8 w-8", s <= stars ? "text-garden-gold fill-garden-gold" : "text-garden-border-subtle")}
              />
            </motion.div>
          ))}
        </div>

        {/* Personal best badge */}
        {result.isPersonalBest && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 350, damping: 18, delay: 1 }}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-garden-gold/15 border border-garden-gold/30"
          >
            <span className="text-garden-gold text-xs font-mono font-bold uppercase tracking-wider">
              New Personal Best!
            </span>
          </motion.div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.3 + i * 0.07 }}
            className="rounded-xl bg-garden-surface/50 border border-garden-border-subtle px-4 py-3"
          >
            <p className="font-sans text-xs text-garden-text-dim uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="font-mono text-lg font-semibold text-garden-text">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onDashboard}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-garden-surface/75 border border-garden-border-subtle text-garden-text-muted text-sm font-medium hover:text-garden-text hover:border-garden-border transition-colors"
        >
          <Home className="h-4 w-4" />
          Dashboard
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onPlayAgain}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-colors",
            mode === "sprint" && "bg-garden-gold/15 border-garden-gold/30 text-garden-gold hover:bg-garden-gold/25",
            mode === "marathon" && "bg-garden-cyan/15 border-garden-cyan/30 text-garden-cyan hover:bg-garden-cyan/25",
            mode === "blitz" && "bg-garden-rose/15 border-garden-rose/30 text-garden-rose hover:bg-garden-rose/25",
          )}
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </motion.button>
      </div>
    </motion.div>
  );
}
