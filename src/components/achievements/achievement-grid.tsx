"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { AchievementDetailCard } from "./achievement-detail-card";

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

const FILTERS = [
  { key: "all", label: "All" },
  { key: "milestone", label: "Milestones" },
  { key: "streak", label: "Streaks" },
  { key: "volume", label: "Volume" },
  { key: "mastery", label: "Mastery" },
  { key: "level", label: "Level" },
  { key: "special", label: "Special" },
] as const;

const RARITY_ORDER: Record<string, number> = {
  legendary: 0,
  epic: 1,
  rare: 2,
  common: 3,
};

interface AchievementGridProps {
  achievements: AchievementData[];
  /** Map of achievement id -> progress percentage (0–100) for unearned achievements. */
  progressMap?: Record<string, number>;
}

export function AchievementGrid({ achievements, progressMap = {} }: AchievementGridProps) {
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all" ? achievements : achievements.filter((a) => a.type === filter);

  // Sort: earned first (rarity desc: legendary > epic > rare > common),
  // then locked (progress desc so closest-to-unlocking floats up).
  const sorted = [...filtered].sort((a, b) => {
    if (a.earned !== b.earned) return a.earned ? -1 : 1;
    const rarityDiff =
      (RARITY_ORDER[a.rarity] ?? 3) - (RARITY_ORDER[b.rarity] ?? 3);
    if (rarityDiff !== 0) return rarityDiff;
    // Within same earned+rarity bucket, sort locked by progress desc
    if (!a.earned) {
      return (progressMap[b.id] ?? 0) - (progressMap[a.id] ?? 0);
    }
    return 0;
  });

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-4 scrollbar-none">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 font-sans text-xs transition-colors focus-ring",
              filter === f.key
                ? "bg-garden-gold text-garden-bg font-medium"
                : "bg-garden-surface text-garden-text-muted hover:text-garden-text",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid — legendary spans 2 columns */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {sorted.map((achievement, i) => {
          const isLegendary = achievement.rarity === "legendary";
          const isEpic = achievement.rarity === "epic";

          return (
            <motion.div
              key={achievement.id}
              layout
              className={cn(
                isLegendary && "sm:col-span-2 lg:col-span-2",
              )}
            >
              <AchievementDetailCard
                achievement={achievement}
                index={i}
                progress={!achievement.earned ? progressMap[achievement.id] : undefined}
                className={cn(
                  "h-full",
                  // Epic cards get extra bottom padding to feel taller
                  isEpic && "pb-7",
                )}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
