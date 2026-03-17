"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Snowflake, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GOAL_TIERS, STREAK_FREEZE_COST, type GoalTier } from "@/services/gamification/goals";

function SectionCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle p-6",
        className,
      )}
    >
      <h2 className="font-serif text-base font-semibold text-garden-text mb-4">{title}</h2>
      {children}
    </motion.div>
  );
}

interface GoalSettingsProps {
  initialDailyGoalXp: number;
  initialStreakFreezes: number;
  totalXp: number;
  className?: string;
}

export function GoalSettings({
  initialDailyGoalXp,
  initialStreakFreezes,
  totalXp,
  className,
}: GoalSettingsProps) {
  const [selectedXp, setSelectedXp] = useState(initialDailyGoalXp);
  const [freezes, setFreezes] = useState(initialStreakFreezes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  const canAffordFreeze = totalXp >= STREAK_FREEZE_COST;

  async function handleSaveGoal() {
    setSaving(true);
    try {
      await fetch("/api/goals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyGoalXp: selectedXp }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  async function handleBuyFreeze() {
    setBuyError(null);
    setBuying(true);
    try {
      const res = await fetch("/api/streak-freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "buy" }),
      });
      const data = await res.json() as { ok?: boolean; streakFreezes?: number; error?: string };
      if (!res.ok) {
        setBuyError(data.error ?? "Purchase failed");
      } else {
        setFreezes(data.streakFreezes ?? freezes + 1);
      }
    } finally {
      setBuying(false);
    }
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Daily Goal */}
      <SectionCard title="Daily Goal">
        <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-garden-gold-soft blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <p className="text-xs text-garden-text-muted leading-relaxed">
            Set your daily XP target. Goals update immediately — your streak depends on hitting this number each day.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {GOAL_TIERS.map((tier: GoalTier) => {
              const active = tier.xp === selectedXp;
              return (
                <button
                  key={tier.id}
                  onClick={() => setSelectedXp(tier.xp)}
                  className={cn(
                    "relative flex flex-col items-start gap-0.5 rounded-xl border px-4 py-3 text-left transition-all",
                    active
                      ? "border-garden-gold/40 bg-garden-gold/8 ring-1 ring-garden-gold/20"
                      : "border-garden-border-subtle bg-garden-surface-hover hover:border-garden-border",
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="goal-tier-indicator"
                      className="absolute inset-0 rounded-xl bg-garden-gold/5"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 font-sans text-sm font-semibold",
                      active ? "text-garden-gold" : "text-garden-text",
                    )}
                  >
                    {tier.label}
                  </span>
                  <span className="relative z-10 font-mono text-xs text-garden-text-muted">
                    {tier.xp} XP / day
                  </span>
                  <span className="relative z-10 font-sans text-[10px] text-garden-text-faint mt-0.5">
                    {tier.description}
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            onClick={handleSaveGoal}
            disabled={saving || selectedXp === initialDailyGoalXp}
            size="sm"
            className="gap-2"
          >
            {saved ? <CheckCircle className="h-3.5 w-3.5" /> : null}
            {saved ? "Saved!" : saving ? "Saving..." : "Save Goal"}
          </Button>
        </div>
      </SectionCard>

      {/* Streak Freezes */}
      <SectionCard title="Streak Freezes">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-garden-bg border border-garden-border-subtle px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-garden-cyan/10">
              <Snowflake className="h-4 w-4 text-garden-cyan" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-garden-text">
                {freezes} {freezes === 1 ? "freeze" : "freezes"} owned
              </p>
              <p className="text-xs text-garden-text-muted mt-0.5">
                Auto-used when you miss a day
              </p>
            </div>
          </div>

          <p className="text-xs text-garden-text-muted leading-relaxed">
            A streak freeze preserves your streak for one missed day. Freezes are consumed automatically — no action needed.
          </p>

          {buyError && (
            <p className="text-xs text-garden-rose">{buyError}</p>
          )}

          <Button
            onClick={handleBuyFreeze}
            disabled={buying || !canAffordFreeze}
            size="sm"
            variant="outline"
            className="gap-2"
          >
            <Snowflake className="h-3.5 w-3.5" />
            {buying
              ? "Buying..."
              : canAffordFreeze
              ? `Buy Freeze (${STREAK_FREEZE_COST} XP)`
              : `Need ${STREAK_FREEZE_COST} XP to buy`}
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
