"use client";

import { Lightbulb, Code, Eye, HelpCircle, ArrowLeftRight, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

const strategies: Record<string, { icon: LucideIcon; label: string; color: string; bg: string }> = {
  analogy_first: {
    icon: Lightbulb,
    label: "Analogy",
    color: "text-garden-gold",
    bg: "bg-garden-gold-soft border-garden-gold/25",
  },
  code_along: {
    icon: Code,
    label: "Code Along",
    color: "text-garden-cyan",
    bg: "bg-garden-cyan/10 border-garden-cyan/25",
  },
  visual: {
    icon: Eye,
    label: "Visual",
    color: "text-garden-violet",
    bg: "bg-garden-violet/10 border-garden-violet/25",
  },
  socratic: {
    icon: HelpCircle,
    label: "Socratic",
    color: "text-garden-green",
    bg: "bg-garden-green-soft border-garden-green/25",
  },
  compare_contrast: {
    icon: ArrowLeftRight,
    label: "Compare",
    color: "text-garden-cyan",
    bg: "bg-garden-cyan/10 border-garden-cyan/25",
  },
  story: {
    icon: BookOpen,
    label: "Story",
    color: "text-garden-gold",
    bg: "bg-garden-gold-soft border-garden-gold/25",
  },
};

interface StrategyBadgeProps {
  strategy: string;
  className?: string;
}

export function StrategyBadge({ strategy, className }: StrategyBadgeProps) {
  const s = strategies[strategy] ?? strategies.analogy_first;
  const Icon = s.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        s.bg,
        className,
      )}
    >
      <Icon className={cn("h-3 w-3 shrink-0", s.color)} />
      <span className={cn("font-mono text-[10px] uppercase tracking-wider font-semibold", s.color)}>
        {s.label}
      </span>
    </div>
  );
}
