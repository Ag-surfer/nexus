"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const QUALITY_OPTIONS = [
  { value: 0, label: "Blackout", color: "bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25" },
  { value: 1, label: "Wrong", color: "bg-rose-500/10 text-rose-300 border-rose-500/20 hover:bg-rose-500/20" },
  { value: 2, label: "Hard", color: "bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20" },
  { value: 3, label: "Okay", color: "bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25" },
  { value: 4, label: "Good", color: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20" },
  { value: 5, label: "Perfect", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25" },
] as const;

interface ReviewQualityRatingProps {
  onRate: (quality: number) => void;
  disabled?: boolean;
  className?: string;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const buttonVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

export function ReviewQualityRating({ onRate, disabled, className }: ReviewQualityRatingProps) {
  return (
    <div className={cn("w-full max-w-lg mx-auto", className)}>
      <p className="text-center text-sm text-garden-text-muted mb-3">
        How well did you recall the answer?
      </p>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-3 sm:grid-cols-6 gap-2"
      >
        {QUALITY_OPTIONS.map((opt) => (
          <motion.button
            key={opt.value}
            variants={buttonVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            disabled={disabled}
            onClick={() => onRate(opt.value)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border px-2 py-3",
              "transition-colors duration-200",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              opt.color,
            )}
          >
            <span className="font-mono text-lg font-bold">{opt.value}</span>
            <span className="text-[10px] font-medium uppercase tracking-wider">{opt.label}</span>
          </motion.button>
        ))}
      </motion.div>
      <p className="text-center text-[10px] text-garden-text-faint mt-2">
        Press 0-5 to rate with keyboard
      </p>
    </div>
  );
}
