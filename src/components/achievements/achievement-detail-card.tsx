"use client";

import { motion } from "framer-motion";
import {
  Sprout, Flame, Terminal, Brain, Pencil, BookOpen, FlaskConical,
  Star, Trophy, Crown, TreePine, Mountain, Network, Compass, Zap, Lock, Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface AchievementData {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  rarity: string;
  earned: boolean;
  earnedAt: string | null;
}

// ── Rarity styling map ───────────────────────────────────────────────────────
const RARITY_STYLE = {
  common: {
    bg: "bg-garden-green/10",
    text: "text-garden-green",
    border: "border-garden-green/30",
    glow: "",
    gradFrom: "from-garden-green/5",
    badgeBg: "bg-garden-green/15",
    badgeText: "text-garden-green",
    ringColor: "#4A9D6E",
  },
  rare: {
    bg: "bg-garden-cyan/10",
    text: "text-garden-cyan",
    border: "border-garden-cyan/40",
    glow: "shadow-[0_0_20px_rgba(93,173,226,0.15)]",
    gradFrom: "from-garden-cyan/5",
    badgeBg: "bg-garden-cyan/15",
    badgeText: "text-garden-cyan",
    ringColor: "#5BB8C4",
  },
  epic: {
    bg: "bg-garden-violet/10",
    text: "text-garden-violet",
    border: "border-garden-violet/40",
    glow: "shadow-[0_0_24px_rgba(167,139,250,0.2)]",
    gradFrom: "from-garden-violet/5",
    badgeBg: "bg-garden-violet/15",
    badgeText: "text-garden-violet",
    ringColor: "#9B72CF",
  },
  legendary: {
    bg: "bg-garden-gold/10",
    text: "text-garden-gold",
    border: "border-garden-gold/50",
    glow: "shadow-[0_0_30px_rgba(212,168,67,0.25)]",
    gradFrom: "from-garden-gold/6",
    badgeBg: "bg-garden-gold/15",
    badgeText: "text-garden-gold",
    ringColor: "#D4A843",
  },
} as const;

type RarityKey = keyof typeof RARITY_STYLE;

const ICON_MAP: Record<string, LucideIcon> = {
  sprout: Sprout, flame: Flame, terminal: Terminal, brain: Brain,
  pencil: Pencil, notebook: BookOpen, book: BookOpen, flask: FlaskConical,
  star: Star, trophy: Trophy, crown: Crown, seedling: Sprout,
  tree: TreePine, mountain: Mountain, network: Network, compass: Compass, zap: Zap,
};

const RARITY_LABEL: Record<string, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

interface AchievementDetailCardProps {
  achievement: AchievementData;
  index: number;
  /** Progress toward unlocking (0–100). Only shown for unearned achievements. */
  progress?: number;
  className?: string;
}

export function AchievementDetailCard({
  achievement,
  index,
  progress,
  className,
}: AchievementDetailCardProps) {
  const rarity = RARITY_STYLE[(achievement.rarity as RarityKey)] ?? RARITY_STYLE.common;
  const EarnedIcon = ICON_MAP[achievement.icon] ?? Bot;
  const isLegendary = achievement.rarity === "legendary";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, type: "spring", stiffness: 300, damping: 25 }}
      whileHover={{ y: -3, transition: { type: "spring", stiffness: 400, damping: 15 } }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        // Base glass card
        "relative overflow-hidden rounded-2xl border p-5",
        "bg-gradient-to-br to-transparent",
        "bg-garden-surface/75 backdrop-blur-md",
        "group cursor-default",
        // Earned vs locked styling
        achievement.earned
          ? [rarity.gradFrom, rarity.border, rarity.glow]
          : ["from-transparent", "border-garden-border-subtle", "opacity-50 grayscale"],
        // Legendary gets the animated border CSS class (adds rotating conic gradient)
        achievement.earned && isLegendary && "animated-border",
        className,
      )}
    >
      {/* Decorative glow orb — earned only */}
      {achievement.earned && (
        <div
          className={cn(
            "absolute -top-8 -right-8 w-28 h-28 rounded-full blur-3xl pointer-events-none",
            isLegendary ? "bg-garden-gold/10" : "opacity-30",
            achievement.rarity === "rare" && "bg-garden-cyan/10",
            achievement.rarity === "epic" && "bg-garden-violet/10",
            achievement.rarity === "common" && "bg-garden-green/10",
          )}
        />
      )}

      {/* Animated SVG ring — earned only */}
      {achievement.earned && (
        <svg className="absolute top-3 right-3 w-8 h-8 opacity-60" viewBox="0 0 32 32">
          <motion.circle
            cx="16" cy="16" r="13"
            stroke={rarity.ringColor}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: index * 0.05, ease: "easeOut" }}
          />
          {isLegendary && (
            <motion.circle
              cx="16" cy="16" r="10"
              stroke={rarity.ringColor}
              strokeWidth="0.5"
              strokeDasharray="2 2"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "16px 16px" }}
            />
          )}
        </svg>
      )}

      <div className="flex items-start gap-3">
        {/* Icon area */}
        <motion.div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
            achievement.earned ? rarity.bg : "bg-garden-bg-deep",
          )}
          whileHover={achievement.earned ? { rotate: [0, -5, 5, 0], scale: 1.05 } : undefined}
          transition={{ duration: 0.3 }}
        >
          {achievement.earned ? (
            <EarnedIcon className={cn("h-6 w-6", rarity.text)} />
          ) : (
            <Lock className="h-5 w-5 text-garden-text-dim" strokeWidth={2.5} />
          )}
        </motion.div>

        <div className="min-w-0 flex-1">
          <p className={cn(
            "font-sans text-sm font-semibold truncate",
            achievement.earned ? "text-garden-text" : "text-garden-text-muted",
          )}>
            {achievement.title}
          </p>
          <p className="font-sans text-xs text-garden-text-muted mt-0.5 leading-relaxed">
            {achievement.description}
          </p>

          {/* Rarity badge + earned date */}
          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            <span className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full",
              "font-mono text-[10px] uppercase tracking-widest font-semibold",
              achievement.earned
                ? [rarity.badgeBg, rarity.badgeText]
                : "bg-garden-surface text-garden-text-faint",
            )}>
              {RARITY_LABEL[achievement.rarity] ?? achievement.rarity}
            </span>
            {achievement.earned && achievement.earnedAt && (
              <>
                <span className="text-garden-text-faint text-[10px]">&middot;</span>
                <span className="font-mono text-[10px] text-garden-text-faint">
                  {new Date(achievement.earnedAt).toLocaleDateString("en", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </>
            )}
          </div>

          {/* Progress bar — unearned only */}
          {!achievement.earned && progress != null && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] text-garden-text-faint">Progress</span>
                <span className="font-mono text-[10px] text-garden-text-faint">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-garden-bg-deep overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 0.8, delay: index * 0.04, ease: "easeOut" }}
                  className="h-full rounded-full bg-garden-text-faint/50"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
