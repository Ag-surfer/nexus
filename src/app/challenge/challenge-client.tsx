"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import type { ReviewItem } from "@/services/db/schema";
import { ModeSelector } from "@/components/challenge/mode-selector";
import { ChallengeSession } from "@/components/challenge/challenge-session";

type ChallengeMode = "sprint" | "marathon" | "blitz";

interface ChallengeClientProps {
  items: ReviewItem[];
  personalBests: Record<ChallengeMode, number>;
}

export default function ChallengeClient({ items, personalBests }: ChallengeClientProps) {
  const [activeMode, setActiveMode] = useState<ChallengeMode | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-garden-gold-soft flex items-center justify-center">
            <Zap className="h-8 w-8 text-garden-gold/60" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-garden-text">
            No cards due for review
          </h2>
          <p className="text-sm text-garden-text-muted max-w-xs">
            Your garden is fully tended. Come back tomorrow when new cards are ready for the arena.
          </p>
        </motion.div>
      </div>
    );
  }

  if (activeMode) {
    return (
      <ChallengeSession
        mode={activeMode}
        items={items}
        personalBest={personalBests[activeMode]}
        onExit={() => setActiveMode(null)}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8 text-center"
      >
        <h1 className="font-serif text-3xl font-bold text-garden-text mb-2">
          Challenge Mode
        </h1>
        <p className="text-sm text-garden-text-muted">
          {items.length} cards ready — test your speed and build your combo
        </p>
      </motion.div>

      <ModeSelector personalBests={personalBests} onSelect={setActiveMode} />
    </div>
  );
}
