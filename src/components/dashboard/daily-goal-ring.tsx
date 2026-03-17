"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDailyGoalProgress } from "@/services/gamification/goals";

interface DailyGoalRingProps {
  currentXP: number;
  targetXP: number;
  className?: string;
}

const SIZE = 40;
const STROKE = 4;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GRAD_ID = "daily-goal-ring-grad";

export function DailyGoalRing({ currentXP, targetXP, className }: DailyGoalRingProps) {
  const { current, target, percent, met } = getDailyGoalProgress(currentXP, targetXP);

  const offset = CIRCUMFERENCE - (CIRCUMFERENCE * percent) / 100;

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="-rotate-90" aria-hidden>
          <defs>
            <linearGradient id={GRAD_ID} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--color-garden-green)" />
              <stop offset="100%" stopColor="var(--color-garden-gold)" />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--color-garden-bg-deep)"
            strokeWidth={STROKE}
          />

          {/* Progress arc */}
          <motion.circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={`url(#${GRAD_ID})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ filter: met ? "drop-shadow(0 0 4px var(--color-garden-gold-glow))" : undefined }}
          />
        </svg>

        {/* Center: checkmark when met, else nothing */}
        {met && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.8 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <CheckCircle2 className="h-4 w-4 text-garden-gold" />
          </motion.div>
        )}
      </div>

      {/* Fraction label */}
      <span className="font-mono text-[10px] tabular-nums text-garden-text-muted leading-none">
        {current}/{target}
      </span>
    </div>
  );
}
