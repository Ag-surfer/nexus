"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ReviewCard } from "./review-card";
import { ReviewQualityRating } from "./review-quality-rating";
import { ReviewSessionSummary } from "./review-session-summary";
import { emitXPGain, emitAchievementUnlock, emitRefreshSidebar } from "@/lib/events";
import type { ReviewItem } from "@/services/db/schema";

type SessionState = "reviewing" | "rating" | "submitting" | "complete";

interface SessionResult {
  quality: number;
  xpEarned: number;
}

interface ReviewSessionProps {
  items: ReviewItem[];
  className?: string;
}

export function ReviewSession({ items, className }: ReviewSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [state, setState] = useState<SessionState>("reviewing");
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [achievements, setAchievements] = useState<{ id: string; title: string; icon: string; rarity: string }[]>([]);

  const currentItem = items[currentIndex];
  const progress = items.length > 0 ? ((currentIndex) / items.length) * 100 : 0;

  const handleFlip = useCallback(() => {
    if (state === "reviewing") {
      setIsFlipped(true);
      setState("rating");
    } else if (state === "rating") {
      setIsFlipped(false);
      setState("reviewing");
    }
  }, [state]);

  const handleRate = useCallback(async (quality: number) => {
    if (!currentItem || state !== "rating") return;
    setState("submitting");

    try {
      const res = await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: currentItem.id, quality }),
      });
      const data = await res.json();

      const xpEarned = data.xpEarned ?? 0;
      if (xpEarned > 0) emitXPGain(xpEarned);
      if (data.newAchievements?.length > 0) {
        setAchievements((prev) => [...prev, ...data.newAchievements]);
        for (const a of data.newAchievements) emitAchievementUnlock(a.title);
      }

      setResults((prev) => [...prev, { quality, xpEarned }]);

      // Move to next card or complete
      if (currentIndex + 1 < items.length) {
        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
        setState("reviewing");
      } else {
        emitRefreshSidebar();
        setState("complete");
      }
    } catch {
      // Reset to allow retry
      setState("rating");
    }
  }, [currentItem, currentIndex, items.length, state]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      }
      if (state === "rating" && e.key >= "0" && e.key <= "5") {
        e.preventDefault();
        handleRate(Number(e.key));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleFlip, handleRate, state]);

  if (state === "complete") {
    return (
      <ReviewSessionSummary
        results={results}
        totalCards={items.length}
        achievements={achievements}
      />
    );
  }

  if (!currentItem) return null;

  return (
    <div className={className}>
      {/* Progress bar */}
      <div className="w-full max-w-lg mx-auto mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs text-garden-text-muted">
            Card {currentIndex + 1} of {items.length}
          </span>
          <span className="font-mono text-xs text-garden-text-faint">
            {state === "reviewing" ? "Space to flip" : state === "rating" ? "Rate 0-5" : "Saving..."}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, var(--color-garden-green-dim), var(--color-garden-gold))",
            }}
          />
        </div>
      </div>

      {/* Card */}
      <ReviewCard
        question={currentItem.question}
        answer={currentItem.answer}
        hint={currentItem.hint}
        domain={currentItem.domain}
        topic={currentItem.topic}
        isFlipped={isFlipped}
        onFlip={handleFlip}
      />

      {/* Quality rating — only shown when flipped */}
      {(state === "rating" || state === "submitting") && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6"
        >
          <ReviewQualityRating
            onRate={handleRate}
            disabled={state === "submitting"}
          />
        </motion.div>
      )}
    </div>
  );
}
