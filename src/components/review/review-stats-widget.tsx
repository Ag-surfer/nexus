"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RotateCcw, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/lib/animations";

interface ReviewStatsWidgetProps {
  dueToday: number;
  reviewedToday: number;
  className?: string;
}

export function ReviewStatsWidget({ dueToday, reviewedToday, className }: ReviewStatsWidgetProps) {
  const total = dueToday + reviewedToday;
  const progress = total > 0 ? Math.round((reviewedToday / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={className}
    >
      <Magnetic strength={0.15}>
      <Link
        href="/review"
        className={cn(
          "block rounded-2xl p-4",
          "bg-garden-surface/75 backdrop-blur-md",
          "border transition-all duration-200",
          "hover:border-garden-violet/25",
          "group",
          dueToday >= 10
            ? "border-garden-violet/30 shadow-[0_0_20px_rgba(167,139,250,0.1)]"
            : "border-garden-border-subtle",
        )}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-garden-violet/10">
              <RotateCcw className={cn(
                "h-4 w-4 text-garden-violet",
                dueToday > 0 && "animate-[spin_3s_ease-in-out_infinite]",
              )} />
            </div>
            <div>
              <p className="font-sans text-sm font-medium text-garden-text">
                Reviews Due
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className={cn(
              "font-mono text-2xl font-bold",
              dueToday > 0 ? "text-garden-violet" : "text-garden-text-muted",
            )}>
              {dueToday}
            </span>
          </div>
        </div>

        {/* Mini progress */}
        <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="h-full rounded-full bg-garden-violet/60"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-garden-text-faint">
            {reviewedToday} reviewed today
          </span>
          <ArrowRight className="h-3 w-3 text-garden-text-faint group-hover:text-garden-violet transition-colors" />
        </div>
      </Link>
      </Magnetic>
    </motion.div>
  );
}
