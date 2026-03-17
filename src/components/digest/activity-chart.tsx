"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  xp: number;
  label: string;
  isToday: boolean;
}

interface ActivityChartProps {
  days: DayData[];
  averageXP: number;
  className?: string;
}

export function ActivityChart({ days, averageXP, className }: ActivityChartProps) {
  const maxXP = Math.max(...days.map((d) => d.xp), averageXP, 1);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Bars */}
      <div className="space-y-2">
        {days.map((day, i) => {
          const barWidth = day.xp > 0 ? Math.max((day.xp / maxXP) * 100, 3) : 0;
          const avgWidth = (averageXP / maxXP) * 100;

          return (
            <div key={day.date} className="flex items-center gap-3">
              <span
                className={cn(
                  "font-mono text-xs w-8 shrink-0 text-right",
                  day.isToday ? "text-garden-gold" : "text-garden-text-muted",
                )}
              >
                {day.label}
              </span>

              <div className="relative flex-1 h-7">
                {/* Background track */}
                <div className="absolute inset-0 rounded-md bg-garden-bg-deep" />

                {/* Average dashed line */}
                <div
                  className="absolute top-0 bottom-0 w-px border-l border-dashed border-garden-text-dim/40 z-10"
                  style={{ left: `${avgWidth}%` }}
                />

                {/* XP bar */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className={cn(
                    "absolute top-0 bottom-0 rounded-md",
                    day.isToday
                      ? "bg-gradient-to-r from-garden-gold to-garden-gold/70 shadow-[0_0_12px_rgba(212,168,67,0.35)]"
                      : "bg-gradient-to-r from-garden-gold/70 to-garden-gold/40",
                  )}
                />

                {/* XP label inside bar */}
                {day.xp > 0 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + i * 0.07 }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-garden-text-muted z-20"
                  >
                    {day.xp} XP
                  </motion.span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 pt-1 pl-11">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 border-t border-dashed border-garden-text-dim/60" />
          <span className="font-sans text-xs text-garden-text-dim">
            avg {Math.round(averageXP)} XP/day
          </span>
        </div>
        {days.some((d) => d.isToday && d.xp > 0) && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-2 rounded-sm bg-garden-gold/80" />
            <span className="font-sans text-xs text-garden-text-dim">today</span>
          </div>
        )}
      </div>
    </div>
  );
}
