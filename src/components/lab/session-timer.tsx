"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SessionTimerProps {
  expiresAt: string;
  className?: string;
}

function formatCountdown(totalSeconds: number): string {
  if (totalSeconds <= 0) return "00:00";
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function getSecondsRemaining(expiresAt: string): number {
  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
}

export function SessionTimer({ expiresAt, className }: SessionTimerProps) {
  const [seconds, setSeconds] = useState(() => getSecondsRemaining(expiresAt));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Initial tick + start interval — use setTimeout for the initial sync
    // to avoid direct setState in effect body
    const initialTimer = setTimeout(() => {
      setSeconds(getSecondsRemaining(expiresAt));
    }, 0);
    intervalRef.current = setInterval(() => {
      setSeconds(getSecondsRemaining(expiresAt));
    }, 1000);
    return () => {
      clearTimeout(initialTimer);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [expiresAt]);

  const expired = seconds <= 0;
  const criticalPulse = seconds > 0 && seconds <= 120;

  const colorClass = expired
    ? "text-garden-rose"
    : seconds <= 300
    ? "text-garden-rose"
    : seconds <= 600
    ? "text-garden-gold"
    : "text-garden-green";

  return (
    <motion.span
      animate={
        criticalPulse
          ? { scale: [1, 1.06, 1], opacity: [1, 0.75, 1] }
          : { scale: 1, opacity: 1 }
      }
      transition={
        criticalPulse
          ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.2 }
      }
      className={cn(
        "font-mono font-semibold tabular-nums transition-colors duration-500",
        colorClass,
        className,
      )}
    >
      {expired ? "Expired" : formatCountdown(seconds)}
    </motion.span>
  );
}
