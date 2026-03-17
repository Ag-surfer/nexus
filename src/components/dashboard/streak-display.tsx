"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useCountUp } from "./use-count-up";

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
  className?: string;
}

export function StreakDisplay({
  currentStreak,
  longestStreak,
  className,
}: StreakDisplayProps) {
  const animatedStreak = useCountUp(currentStreak, { delay: 500 });
  const isActive = currentStreak > 0;
  const isHot = currentStreak >= 7;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35, type: "spring", stiffness: 150 }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        "p-5 flex flex-col items-center justify-center min-w-[140px]",
        className,
      )}
    >
      {/* Hot streak glow */}
      {isHot && (
        <div className="absolute inset-0 rounded-2xl bg-garden-gold/5 pointer-events-none" />
      )}

      {/* Animated flame SVG */}
      <motion.svg
        width="36"
        height="44"
        viewBox="0 0 36 44"
        fill="none"
        className="mb-2"
        animate={isActive ? { scale: [1, 1.08, 1] } : undefined}
        transition={isActive ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <defs>
          <linearGradient id="flame-grad" x1="18" y1="44" x2="18" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isActive ? "#D4A843" : "#5A6B5E"} />
            <stop offset="50%" stopColor={isActive ? "#E8B84A" : "#5A6B5E"} />
            <stop offset="100%" stopColor={isActive ? "#FF6B35" : "#5A6B5E"} />
          </linearGradient>
          {isActive && (
            <filter id="flame-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          )}
        </defs>

        {/* Outer flame */}
        <motion.path
          d="M18 4C18 4 6 18 6 28C6 35 11 40 18 40C25 40 30 35 30 28C30 18 18 4 18 4Z"
          fill="url(#flame-grad)"
          fillOpacity={isActive ? 0.8 : 0.3}
          filter={isActive ? "url(#flame-glow)" : undefined}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5 }}
        />

        {/* Inner flame */}
        {isActive && (
          <motion.path
            d="M18 16C18 16 12 24 12 30C12 34 14.5 36 18 36C21.5 36 24 34 24 30C24 24 18 16 18 16Z"
            fill="#FFD700"
            fillOpacity="0.6"
            animate={{ d: [
              "M18 16C18 16 12 24 12 30C12 34 14.5 36 18 36C21.5 36 24 34 24 30C24 24 18 16 18 16Z",
              "M18 18C18 18 13 25 13 30C13 33.5 15 35 18 35C21 35 23 33.5 23 30C23 25 18 18 18 18Z",
              "M18 16C18 16 12 24 12 30C12 34 14.5 36 18 36C21.5 36 24 34 24 30C24 24 18 16 18 16Z",
            ] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </motion.svg>

      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-bold text-garden-text tabular-nums">
          {animatedStreak}
        </span>
        <span className="font-sans text-sm text-garden-text-muted">days</span>
      </div>

      <p className="mt-1 font-mono text-xs text-garden-text-faint">
        Best: {longestStreak}
      </p>
    </motion.div>
  );
}
