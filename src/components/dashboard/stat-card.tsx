"use client";

import { motion } from "framer-motion";
import { Zap, TrendingUp, BookOpen, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp } from "./use-count-up";
import type { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  zap: Zap,
  "trending-up": TrendingUp,
  "book-open": BookOpen,
  terminal: Terminal,
};

const accentMap: Record<string, { bg: string; text: string; glow: string; ring: string }> = {
  zap: { bg: "bg-garden-gold/15", text: "text-garden-gold", glow: "bg-garden-gold", ring: "border-garden-gold/10" },
  "trending-up": { bg: "bg-garden-green/15", text: "text-garden-green", glow: "bg-garden-green", ring: "border-garden-green/10" },
  "book-open": { bg: "bg-garden-cyan/15", text: "text-garden-cyan", glow: "bg-garden-cyan", ring: "border-garden-cyan/10" },
  terminal: { bg: "bg-garden-violet/15", text: "text-garden-violet", glow: "bg-garden-violet", ring: "border-garden-violet/10" },
};

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  suffix?: string;
  trend?: { value: number; positive: boolean };
  delay?: number;
  className?: string;
}

export function StatCard({
  icon,
  label,
  value,
  suffix,
  trend,
  delay = 0,
  className,
}: StatCardProps) {
  const Icon = iconMap[icon] ?? Zap;
  const accent = accentMap[icon] ?? accentMap.zap;
  const animatedValue = useCountUp(value, { delay: 300 + delay * 1000 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, type: "spring", stiffness: 200, damping: 20 }}
      whileHover={{ y: -3, transition: { type: "spring", stiffness: 400, damping: 15 } }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border", accent.ring,
        "p-5 group cursor-default",
        className,
      )}
    >
      {/* Ambient glow orb */}
      <div className={cn(
        "absolute -top-8 -right-8 w-28 h-28 rounded-full blur-3xl pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-500",
        accent.glow,
      )} />

      {/* Pulse ring on hover */}
      <motion.div
        className={cn("absolute -top-8 -right-8 w-28 h-28 rounded-full border opacity-0 group-hover:opacity-100", accent.ring)}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2.5 mb-3">
          <motion.div
            className={cn("flex h-9 w-9 items-center justify-center rounded-xl", accent.bg)}
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.4 }}
          >
            <Icon className={cn("h-4 w-4", accent.text)} />
          </motion.div>
          <span className="font-sans text-xs text-garden-text-muted uppercase tracking-wider">
            {label}
          </span>
        </div>

        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-garden-text tabular-nums">
            {animatedValue.toLocaleString()}
          </span>
          {suffix && (
            <span className="font-sans text-sm text-garden-text-muted">{suffix}</span>
          )}
        </div>

        {trend && (
          <motion.p
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.3 }}
            className={cn(
              "mt-1.5 font-mono text-xs flex items-center gap-1",
              trend.positive ? "text-garden-green" : "text-garden-rose",
            )}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d={trend.positive ? "M5 2L8 6H2L5 2Z" : "M5 8L8 4H2L5 8Z"}
                fill="currentColor"
              />
            </svg>
            {trend.positive ? "+" : ""}{trend.value} today
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
