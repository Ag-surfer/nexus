"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ChallengeMode = "sprint" | "marathon" | "blitz";

interface ModeConfig {
  id: ChallengeMode;
  label: string;
  emoji: string;
  seconds: number;
  tagline: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  accentButton: string;
}

const MODES: ModeConfig[] = [
  {
    id: "sprint",
    label: "Sprint",
    emoji: "⚡",
    seconds: 60,
    tagline: "Fast-paced. Test raw recall speed.",
    accentText: "text-garden-gold",
    accentBg: "bg-garden-gold/10",
    accentBorder: "border-garden-gold/25",
    accentButton: "bg-garden-gold/15 hover:bg-garden-gold/25 text-garden-gold border-garden-gold/30",
  },
  {
    id: "marathon",
    label: "Marathon",
    emoji: "🏃",
    seconds: 180,
    tagline: "Endurance run. Sustained focus wins.",
    accentText: "text-garden-cyan",
    accentBg: "bg-garden-cyan/10",
    accentBorder: "border-garden-cyan/25",
    accentButton: "bg-garden-cyan/15 hover:bg-garden-cyan/25 text-garden-cyan border-garden-cyan/30",
  },
  {
    id: "blitz",
    label: "Blitz",
    emoji: "🔥",
    seconds: 30,
    tagline: "Ultra-fast. Maximum pressure.",
    accentText: "text-garden-rose",
    accentBg: "bg-garden-rose/10",
    accentBorder: "border-garden-rose/25",
    accentButton: "bg-garden-rose/15 hover:bg-garden-rose/25 text-garden-rose border-garden-rose/30",
  },
];

interface ModeSelectorProps {
  personalBests: Record<ChallengeMode, number>;
  onSelect: (mode: ChallengeMode) => void;
  className?: string;
}

export function ModeSelector({ personalBests, onSelect, className }: ModeSelectorProps) {
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-3 gap-4", className)}>
      {MODES.map((mode, index) => (
        <motion.div
          key={mode.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.08 }}
          whileHover={{ y: -3, transition: { duration: 0.2 } }}
          className={cn(
            "relative overflow-hidden rounded-2xl",
            "bg-garden-surface/75 backdrop-blur-md",
            "border transition-colors duration-200",
            "border-garden-border-subtle",
            mode.accentBorder,
            "p-6 flex flex-col gap-4",
          )}
        >
          {/* Glow orb */}
          <div className={cn("absolute -top-6 -right-6 w-20 h-20 rounded-full blur-3xl pointer-events-none opacity-50", mode.accentBg)} />

          <div className="relative z-10 flex flex-col gap-4 h-full">
            {/* Icon + timer */}
            <div className="flex items-start justify-between">
              <span className="text-3xl">{mode.emoji}</span>
              <span className={cn("font-mono text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded-lg", mode.accentBg, mode.accentText)}>
                {mode.seconds}s
              </span>
            </div>

            {/* Title + tagline */}
            <div className="flex-1">
              <h3 className={cn("font-serif text-lg font-bold mb-1", mode.accentText)}>
                {mode.label}
              </h3>
              <p className="text-xs text-garden-text-muted leading-relaxed">
                {mode.tagline}
              </p>
            </div>

            {/* Personal best */}
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-xs text-garden-text-dim uppercase tracking-wider">Best</span>
              <span className={cn("font-mono text-sm font-semibold", personalBests[mode.id] > 0 ? mode.accentText : "text-garden-text-dim")}>
                {personalBests[mode.id] > 0 ? personalBests[mode.id].toLocaleString() : "—"}
              </span>
            </div>

            {/* Start button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(mode.id)}
              className={cn(
                "w-full py-2.5 rounded-xl text-sm font-semibold border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/50",
                mode.accentButton,
              )}
            >
              Start {mode.label}
            </motion.button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
