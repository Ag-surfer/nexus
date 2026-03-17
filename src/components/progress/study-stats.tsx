"use client";

import { motion } from "framer-motion";
import { Clock, Target, BookOpen, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface StudyStatsProps {
  totalHours: number;
  avgMastery: number;
  lessonsCompleted: number;
  achievementCount: number;
}

const stats = [
  { key: "hours", icon: Clock, label: "Study Hours", color: "text-garden-cyan", bg: "bg-garden-cyan/10" },
  { key: "mastery", icon: Target, label: "Avg Mastery", color: "text-garden-gold", bg: "bg-garden-gold-soft" },
  { key: "lessons", icon: BookOpen, label: "Lessons Done", color: "text-garden-green", bg: "bg-garden-green-soft" },
  { key: "achievements", icon: Trophy, label: "Achievements", color: "text-garden-violet", bg: "bg-garden-violet/10" },
] as const;

export function StudyStats({ totalHours, avgMastery, lessonsCompleted, achievementCount }: StudyStatsProps) {
  const values: Record<string, string> = {
    hours: `${totalHours}h`,
    mastery: avgMastery > 0 ? `${avgMastery}%` : "—",
    lessons: String(lessonsCompleted),
    achievements: String(achievementCount),
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.05 }}
          className={cn(
            "rounded-2xl p-4",
            "bg-garden-surface/75 backdrop-blur-md",
            "border border-garden-border-subtle",
          )}
        >
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg mb-2", stat.bg)}>
            <stat.icon className={cn("h-4 w-4", stat.color)} />
          </div>
          <p className="font-mono text-xl font-semibold text-garden-text">{values[stat.key]}</p>
          <p className="font-sans text-xs text-garden-text-muted">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
}
