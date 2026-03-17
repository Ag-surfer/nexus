"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReviewItem } from "@/services/db/schema";
import { ChallengeResults } from "./challenge-results";

type ChallengeMode = "sprint" | "marathon" | "blitz";
type Phase = "countdown" | "playing" | "complete";

const MODE_DURATION: Record<ChallengeMode, number> = { sprint: 60, marathon: 180, blitz: 30 };
const MODE_COLOR: Record<ChallengeMode, string> = {
  sprint: "text-garden-gold",
  marathon: "text-garden-cyan",
  blitz: "text-garden-rose",
};
const MODE_BG: Record<ChallengeMode, string> = {
  sprint: "bg-garden-gold/10",
  marathon: "bg-garden-cyan/10",
  blitz: "bg-garden-rose/10",
};

function getComboMultiplier(combo: number) {
  if (combo >= 10) return 3;
  if (combo >= 6) return 2;
  if (combo >= 3) return 1.5;
  return 1;
}

interface ChallengeSessionProps {
  mode: ChallengeMode;
  items: ReviewItem[];
  personalBest: number;
  onExit: () => void;
  className?: string;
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

export function ChallengeSession({ mode, items, personalBest, onExit, className }: ChallengeSessionProps) {
  const duration = MODE_DURATION[mode];
  const [phase, setPhase] = useState<Phase>("countdown");
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [cardIndex, setCardIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const submitInFlight = useRef(false);
  const finishRef = useRef<(() => void) | null>(null);

  const currentItem = items[cardIndex % items.length];

  const finishSession = useCallback(async (finalScore: number, finalCorrect: number, finalTotal: number, finalMaxCombo: number) => {
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    const accuracy = finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 0;
    const xpEarned = Math.round(finalScore / 2);
    try {
      const res = await fetch("/api/challenge/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, score: finalScore, cardsCompleted: finalTotal, maxCombo: finalMaxCombo, accuracy, xpEarned, durationSeconds: duration }),
      });
      const data = await res.json() as { isPersonalBest?: boolean };
      setResult({ score: finalScore, cardsCompleted: finalTotal, maxCombo: finalMaxCombo, accuracy, xpEarned, durationSeconds: duration, isPersonalBest: data.isPersonalBest ?? finalScore > personalBest });
    } catch {
      setResult({ score: finalScore, cardsCompleted: finalTotal, maxCombo: finalMaxCombo, accuracy, xpEarned, durationSeconds: duration, isPersonalBest: finalScore > personalBest });
    }
    setPhase("complete");
  }, [mode, duration, personalBest]);

  // Keep a ref to the latest finishSession args so the timer callback can call it
  useEffect(() => {
    finishRef.current = () => finishSession(score, correct, total, maxCombo);
  }, [score, correct, total, maxCombo, finishSession]);

  // Countdown phase — 3…2…1…GO! then play
  useEffect(() => {
    if (phase !== "countdown") return;
    const delay = countdown === 0 ? 700 : 900;
    const t = setTimeout(() => {
      if (countdown === 0) setPhase("playing");
      else setCountdown((c) => c - 1);
    }, delay);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // Timer
  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) {
      // Use setTimeout to avoid synchronous setState in effect body
      const t = setTimeout(() => finishRef.current?.(), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  const advance = useCallback((gotIt: boolean) => {
    const newCombo = gotIt ? combo + 1 : 0;
    const mult = getComboMultiplier(combo);
    const points = gotIt ? Math.round(10 * mult) : 2;
    const newScore = score + points;
    const newCorrect = correct + (gotIt ? 1 : 0);
    const newTotal = total + 1;
    const newMaxCombo = Math.max(maxCombo, newCombo);
    setCombo(newCombo);
    setMaxCombo(newMaxCombo);
    setScore(newScore);
    setCorrect(newCorrect);
    setTotal(newTotal);
    setCardIndex((i) => i + 1);
    // Submit individual review in background (fire and forget)
    fetch("/api/review/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId: currentItem.id, quality: gotIt ? 4 : 1 }) }).catch(() => {});
  }, [combo, score, correct, total, maxCombo, currentItem]);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== "playing") return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "g" || e.key === "ArrowRight") advance(true);
      if (e.key === "m" || e.key === "ArrowLeft") advance(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, advance]);

  const multiplier = getComboMultiplier(combo);
  const timerDanger = timeLeft <= 10 && phase === "playing";

  if (phase === "complete" && result) {
    return <ChallengeResults mode={mode} result={result} onPlayAgain={onExit} onDashboard={onExit} />;
  }

  return (
    <div className={cn("max-w-xl mx-auto py-6 flex flex-col gap-6", className)}>
      {/* Countdown overlay */}
      <AnimatePresence>
        {phase === "countdown" && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-garden-bg/80 backdrop-blur-md"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={countdown}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className={cn("font-serif text-9xl font-bold", countdown === 0 ? "text-garden-green" : MODE_COLOR[mode])}
              >
                {countdown === 0 ? "GO!" : countdown}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="flex items-center justify-between gap-4">
        {/* Timer */}
        <motion.div
          animate={timerDanger ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={timerDanger ? { duration: 1, repeat: Infinity } : {}}
          className={cn(
            "font-mono text-3xl font-bold tabular-nums min-w-[4ch] text-center",
            timerDanger ? "text-garden-rose drop-shadow-[0_0_12px_rgba(251,113,133,0.7)]" : MODE_COLOR[mode],
          )}
        >
          {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
        </motion.div>

        {/* Score */}
        <div className="text-center">
          <p className="font-sans text-xs text-garden-text-dim uppercase tracking-wider">Score</p>
          <p className="font-mono text-2xl font-bold text-garden-text tabular-nums">{score.toLocaleString()}</p>
        </div>

        {/* Combo */}
        <motion.div
          animate={combo >= 3 ? { scale: [1, 1.12, 1] } : { scale: 1 }}
          transition={combo >= 3 ? { duration: 0.3 } : {}}
          className="text-center"
        >
          <p className="font-sans text-xs text-garden-text-dim uppercase tracking-wider">Combo</p>
          <p className={cn(
            "font-mono text-2xl font-bold tabular-nums",
            combo >= 10 ? "text-garden-violet drop-shadow-[0_0_8px_rgba(167,139,250,0.6)]" :
            combo >= 6 ? "text-garden-gold drop-shadow-[0_0_8px_rgba(212,168,67,0.6)]" :
            combo >= 3 ? "text-garden-amber" : "text-garden-text-muted",
          )}>
            {combo}x
          </p>
        </motion.div>
      </div>

      {/* Multiplier badge */}
      {multiplier > 1 && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn("mx-auto px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider", MODE_BG[mode], MODE_COLOR[mode])}
        >
          {multiplier}x Multiplier
        </motion.div>
      )}

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={cardIndex}
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -60, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-8 min-h-[200px] flex items-center justify-center"
        >
          <p className="font-serif text-xl font-medium text-garden-text leading-relaxed text-center">
            {currentItem.question}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => advance(false)}
          className="py-4 rounded-2xl bg-garden-rose/10 border border-garden-rose/25 text-garden-rose font-semibold text-base hover:bg-garden-rose/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-rose/50"
        >
          Missed  <span className="font-mono text-xs opacity-60 ml-1">[M]</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => advance(true)}
          className="py-4 rounded-2xl bg-garden-green/10 border border-garden-green/25 text-garden-green font-semibold text-base hover:bg-garden-green/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-green/50"
        >
          Got it  <span className="font-mono text-xs opacity-60 ml-1">[G]</span>
        </motion.button>
      </div>

      {/* Quit */}
      <button
        type="button"
        onClick={onExit}
        className="text-xs text-garden-text-dim hover:text-garden-text-muted transition-colors text-center"
      >
        Quit challenge
      </button>
    </div>
  );
}
