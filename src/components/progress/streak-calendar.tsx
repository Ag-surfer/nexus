"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyActivity {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  minutesActive: number;
}

interface StreakCalendarProps {
  dailyActivity: DailyActivity[];
  currentStreak: number;
  longestStreak: number;
}

function getIntensity(xp: number): string {
  if (xp === 0) return "bg-garden-bg-deep";
  if (xp < 50) return "bg-garden-green-soft";
  if (xp < 150) return "bg-garden-green-dim";
  return "bg-garden-green";
}

export function StreakCalendar({ dailyActivity, currentStreak, longestStreak }: StreakCalendarProps) {
  // Build 30-day grid
  const today = new Date();
  const days: { date: string; xp: number }[] = [];
  const activityMap = new Map(dailyActivity.map((d) => [d.date, d.xpEarned]));

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    days.push({ date: dateStr, xp: activityMap.get(dateStr) ?? 0 });
  }

  const todayStr = today.toISOString().slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={cn(
        "rounded-2xl p-5",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-base font-semibold text-garden-text">Activity</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-garden-gold" />
            <span className="font-mono text-xs text-garden-gold">{currentStreak}d streak</span>
          </div>
          <span className="font-mono text-xs text-garden-text-faint">best: {longestStreak}d</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {/* Day labels */}
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="text-center font-mono text-[10px] text-garden-text-faint mb-1">
            {d}
          </span>
        ))}

        {/* Pad start to align with day of week */}
        {Array.from({ length: (new Date(days[0].date).getDay() + 6) % 7 }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}

        {days.map((day, i) => (
          <motion.div
            key={day.date}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.02 }}
            title={`${day.date}: ${day.xp} XP`}
            className={cn(
              "aspect-square rounded-md transition-colors",
              getIntensity(day.xp),
              day.date === todayStr && "ring-2 ring-garden-gold ring-offset-1 ring-offset-garden-surface",
            )}
          />
        ))}
      </div>

      <div className="flex items-center gap-2 mt-3 justify-end">
        <span className="font-mono text-[10px] text-garden-text-faint">Less</span>
        {["bg-garden-bg-deep", "bg-garden-green-soft", "bg-garden-green-dim", "bg-garden-green"].map((c, i) => (
          <div key={i} className={cn("h-3 w-3 rounded-sm", c)} />
        ))}
        <span className="font-mono text-[10px] text-garden-text-faint">More</span>
      </div>
    </motion.div>
  );
}
