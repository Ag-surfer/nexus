"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DailyActivity {
  date: string;
  xpEarned: number;
}

interface XPSparklineProps {
  data: DailyActivity[];
}

export function XPSparkline({ data }: XPSparklineProps) {
  // Fill 14 days
  const today = new Date();
  const days: { date: string; xp: number; label: string }[] = [];
  const map = new Map(data.map((d) => [d.date, d.xpEarned]));

  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString("en", { weekday: "narrow" });
    days.push({ date: dateStr, xp: map.get(dateStr) ?? 0, label: dayLabel });
  }

  const maxXP = Math.max(...days.map((d) => d.xp), 1);
  const totalXP = days.reduce((sum, d) => sum + d.xp, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className={cn(
        "rounded-2xl p-5",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-base font-semibold text-garden-text">XP Earned</h3>
        <span className="font-mono text-xs text-garden-gold">{totalXP.toLocaleString()} XP (14d)</span>
      </div>

      <div className="flex items-end gap-1.5 h-32">
        {days.map((day, i) => {
          const height = day.xp > 0 ? Math.max((day.xp / maxXP) * 100, 8) : 4;

          return (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ duration: 0.5, delay: i * 0.03 }}
                title={`${day.date}: ${day.xp} XP`}
                className={cn(
                  "w-full rounded-t-md",
                  day.xp > 0 ? "bg-garden-gold" : "bg-garden-bg-deep",
                )}
              />
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5 mt-1">
        {days.map((day) => (
          <span key={day.date} className="flex-1 text-center font-mono text-[9px] text-garden-text-faint">
            {day.label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
