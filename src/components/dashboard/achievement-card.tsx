"use client";

import { motion } from "framer-motion";
import {
  Sprout, Flame, Terminal, Brain, Pencil, BookOpen, FlaskConical,
  Star, Trophy, Crown, TreePine, Mountain, Network, Compass, Zap, Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface AchievementCardProps {
  achievement: {
    id: string;
    title: string;
    description: string;
    icon: string;
    rarity: string;
    earnedAt: string | null;
  };
  index?: number;
  className?: string;
}

const rarityStyle: Record<string, {
  bg: string;
  text: string;
  border: string;
  strip: string;
  glow: string;
  label: string;
}> = {
  common: {
    bg: "bg-garden-green/12",
    text: "text-garden-green",
    border: "border-garden-green/20",
    strip: "bg-garden-green",
    glow: "bg-garden-green/20",
    label: "Common",
  },
  rare: {
    bg: "bg-garden-cyan/12",
    text: "text-garden-cyan",
    border: "border-garden-cyan/20",
    strip: "bg-garden-cyan",
    glow: "bg-garden-cyan/20",
    label: "Rare",
  },
  epic: {
    bg: "bg-garden-violet/12",
    text: "text-garden-violet",
    border: "border-garden-violet/20",
    strip: "bg-garden-violet",
    glow: "bg-garden-violet/20",
    label: "Epic",
  },
  legendary: {
    bg: "bg-garden-gold/12",
    text: "text-garden-gold",
    border: "border-garden-gold/20",
    strip: "bg-garden-gold",
    glow: "bg-garden-gold/20",
    label: "Legendary",
  },
};

const iconMap: Record<string, LucideIcon> = {
  sprout: Sprout, flame: Flame, terminal: Terminal, brain: Brain,
  pencil: Pencil, notebook: BookOpen, book: BookOpen, flask: FlaskConical,
  star: Star, trophy: Trophy, crown: Crown, seedling: Sprout,
  tree: TreePine, mountain: Mountain, network: Network, compass: Compass,
  zap: Zap,
};

function daysAgo(dateStr: string | null): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export function AchievementCard({
  achievement,
  index = 0,
  className,
}: AchievementCardProps) {
  const rarity = rarityStyle[achievement.rarity] ?? rarityStyle.common;
  const Icon = iconMap[achievement.icon] ?? Bot;
  const earnedText = daysAgo(achievement.earnedAt);

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 280,
        damping: 22,
        delay: index * 0.1,
      }}
      className={cn(
        "relative overflow-hidden rounded-2xl border",
        "bg-garden-surface/75 backdrop-blur-md",
        "card-elevated",
        rarity.border,
        className
      )}
    >
      {/* Colored strip across the top */}
      <div className={cn("absolute top-0 left-0 right-0 h-0.5", rarity.strip)} />

      {/* Ambient glow */}
      <div className={cn("absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-40 pointer-events-none", rarity.glow)} />

      <div className="relative z-10 p-5">
        {/* Header row */}
        <div className="flex items-start gap-3 mb-3">
          <motion.div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
              rarity.bg
            )}
            whileHover={{
              y: [0, -4, 0],
              transition: { duration: 0.4, ease: "easeInOut" },
            }}
          >
            <Icon className={cn("h-6 w-6", rarity.text)} />
          </motion.div>

          <div className="flex-1 min-w-0">
            <p className="font-sans text-sm font-semibold text-garden-text truncate">
              {achievement.title}
            </p>
            <span
              className={cn(
                "inline-block font-mono text-[10px] uppercase tracking-widest mt-0.5",
                rarity.text
              )}
            >
              {rarity.label}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="font-sans text-xs text-garden-text-muted leading-relaxed mb-3">
          {achievement.description}
        </p>

        {/* Footer */}
        {earnedText && (
          <p className="font-mono text-[10px] text-garden-text-muted">
            Earned &middot; {earnedText}
          </p>
        )}
      </div>
    </motion.div>
  );
}
