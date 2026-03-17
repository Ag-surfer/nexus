"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Flame, BookOpen, RotateCcw, Zap, Layers, CheckCircle2, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { emitXPGain, emitRefreshSidebar } from "@/lib/events";

interface Quest {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  current: number;
  completed: boolean;
  type: "xp" | "lessons" | "reviews" | "streak";
}

interface DailyQuestsData {
  quests: Quest[];
  allCompleted: boolean;
  bonusClaimed: boolean;
  bonusXP: number;
}

const ICON_MAP: Record<string, typeof Sparkles> = {
  sparkles: Sparkles,
  book: BookOpen,
  rotate: RotateCcw,
  zap: Zap,
  flame: Flame,
  layers: Layers,
};

const questVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

function QuestRow({ quest }: { quest: Quest }) {
  const Icon = ICON_MAP[quest.icon] ?? Sparkles;
  const progress = quest.target > 0 ? Math.min((quest.current / quest.target) * 100, 100) : 0;

  return (
    <motion.div
      variants={questVariants}
      className={cn(
        "flex items-center gap-3 rounded-xl p-3",
        "border transition-colors duration-300",
        quest.completed
          ? "bg-garden-green/5 border-garden-green/20"
          : "bg-garden-surface/50 border-garden-border-subtle",
      )}
    >
      <div className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
        quest.completed ? "bg-garden-green/15" : "bg-garden-surface-hover",
      )}>
        {quest.completed ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <CheckCircle2 className="h-4 w-4 text-garden-green" />
          </motion.div>
        ) : (
          <Icon className="h-4 w-4 text-garden-text-muted" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-sm font-medium transition-colors",
          quest.completed ? "text-garden-green line-through decoration-garden-green/30" : "text-garden-text",
        )}>
          {quest.description}
        </p>

        {/* Progress bar */}
        {!quest.completed && (
          <div className="mt-1.5 h-1 w-full rounded-full bg-garden-bg overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full rounded-full bg-garden-gold/60"
            />
          </div>
        )}
      </div>

      <span className={cn(
        "font-mono text-xs tabular-nums shrink-0",
        quest.completed ? "text-garden-green" : "text-garden-text-faint",
      )}>
        {quest.current}/{quest.target}
      </span>
    </motion.div>
  );
}

export function DailyQuests({ className }: { className?: string }) {
  const [data, setData] = useState<DailyQuestsData | null>(null);
  const [claiming, setClaiming] = useState(false);

  const fetchQuests = useCallback(() => {
    fetch("/api/quests")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchQuests();

    // Refresh when XP/sidebar changes (e.g. after lesson/review completion)
    const onRefresh = () => setTimeout(fetchQuests, 500);
    window.addEventListener("focus", onRefresh);
    document.addEventListener("nexus:refresh-sidebar", onRefresh);
    document.addEventListener("nexus:xp-gain", onRefresh);
    return () => {
      window.removeEventListener("focus", onRefresh);
      document.removeEventListener("nexus:refresh-sidebar", onRefresh);
      document.removeEventListener("nexus:xp-gain", onRefresh);
    };
  }, [fetchQuests]);

  if (!data || data.quests.length === 0) {
    return null;
  }

  const completedCount = data.quests.filter((q) => q.completed).length;

  async function handleClaim() {
    if (claiming || !data?.allCompleted || data.bonusClaimed) return;
    setClaiming(true);
    try {
      const res = await fetch("/api/quests/claim", { method: "POST" });
      if (res.ok) {
        const result = await res.json();
        emitXPGain(result.bonusXP);
        emitRefreshSidebar();
        setData((prev) => prev ? { ...prev, bonusClaimed: true } : prev);
      }
    } finally {
      setClaiming(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "rounded-2xl p-4",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-garden-gold" />
          <h3 className="font-serif text-sm font-semibold text-garden-text">
            Daily Quests
          </h3>
        </div>
        <span className="font-mono text-[10px] text-garden-text-faint">
          {completedCount}/{data.quests.length} done
        </span>
      </div>

      {/* Quest list */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {data.quests.map((quest) => (
          <QuestRow key={quest.id} quest={quest} />
        ))}
      </motion.div>

      {/* Bonus chest */}
      <AnimatePresence>
        {data.allCompleted && !data.bonusClaimed && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            type="button"
            onClick={handleClaim}
            disabled={claiming}
            className={cn(
              "w-full mt-3 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5",
              "bg-garden-gold text-garden-bg text-sm font-medium",
              "hover:bg-garden-gold-dim transition-colors",
              "disabled:opacity-70",
            )}
          >
            <Gift className="h-4 w-4" />
            {claiming ? "Claiming..." : `Claim +${data.bonusXP} XP Bonus`}
          </motion.button>
        )}

        {data.bonusClaimed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 flex items-center justify-center gap-1.5 text-garden-green"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Bonus claimed! See you tomorrow</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
