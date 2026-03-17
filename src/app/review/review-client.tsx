"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sprout, BookOpen } from "lucide-react";
import { ReviewSession } from "@/components/review/review-session";
import { cn } from "@/lib/utils";
import type { ReviewItem } from "@/services/db/schema";

interface ReviewSessionClientProps {
  items: ReviewItem[];
  stats: { dueToday: number; reviewedToday: number; totalItems: number };
}

export function ReviewSessionClient({ items, stats }: ReviewSessionClientProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4 text-center rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle px-10 py-12"
        >
          <Sprout className="h-12 w-12 text-garden-green/60" />
          <h2 className="font-serif text-2xl font-bold text-garden-text">
            Your garden is well-tended
          </h2>
          <p className="text-sm text-garden-text-muted max-w-sm">
            No reviews due right now. Complete more lessons to grow your review garden, or check back later.
          </p>
          {stats.reviewedToday > 0 && (
            <p className="text-xs text-garden-text-faint">
              You reviewed {stats.reviewedToday} cards today
            </p>
          )}
          <Link
            href="/learn"
            className={cn(
              "mt-2 flex items-center gap-2 rounded-lg",
              "bg-garden-gold/10 border border-garden-gold/20",
              "px-5 py-2 text-sm font-medium text-garden-gold",
              "hover:bg-garden-gold/20 transition-colors",
            )}
          >
            <BookOpen className="h-4 w-4" />
            Continue Learning
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="font-serif text-2xl font-bold text-garden-text mb-1">
          Spaced Review
        </h1>
        <p className="text-sm text-garden-text-muted">
          {stats.dueToday} cards due &middot; strengthen your roots
        </p>
      </motion.div>

      <ReviewSession items={items} />
    </div>
  );
}
