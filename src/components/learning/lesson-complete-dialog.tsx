"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Trophy, ArrowRight, Sprout } from "lucide-react";
import { cn } from "@/lib/utils";
import { emitConfetti } from "@/lib/events";

interface LessonCompleteDialogProps {
  xpEarned: number;
  achievements: { id: string; title: string; icon: string; rarity: string }[];
  hasNextLesson: boolean;
  onContinue: () => void;
  onClose: () => void;
}

export function LessonCompleteDialog({
  xpEarned,
  achievements,
  hasNextLesson,
  onContinue,
  onClose,
}: LessonCompleteDialogProps) {
  useEffect(() => {
    emitConfetti();
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "w-full max-w-sm mx-4 rounded-2xl p-6",
            "bg-garden-surface border border-garden-border-subtle",
            "text-center",
          )}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
            className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-garden-gold-soft mb-4"
          >
            <Sprout className="h-8 w-8 text-garden-gold" />
          </motion.div>

          <h2 className="font-serif text-xl font-bold text-garden-text mb-1">
            Lesson Complete!
          </h2>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-1 text-garden-gold mb-4"
          >
            <Sparkles className="h-4 w-4" />
            <span className="font-mono text-lg font-bold">+{xpEarned} XP</span>
          </motion.div>

          {achievements.length > 0 && (
            <div className="space-y-2 mb-4">
              {achievements.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-2 justify-center"
                >
                  <Trophy className="h-4 w-4 text-garden-gold" />
                  <span className="text-sm text-garden-text">{a.title}</span>
                  <span className="font-mono text-[10px] text-garden-text-muted uppercase">{a.rarity}</span>
                </motion.div>
              ))}
            </div>
          )}

          <button
            onClick={onContinue}
            className={cn(
              "flex items-center justify-center gap-2 w-full rounded-xl px-5 py-2.5",
              "bg-garden-gold text-garden-bg text-sm font-medium",
              "hover:bg-garden-gold-dim transition-colors",
            )}
          >
            {hasNextLesson ? (
              <>Next Lesson <ArrowRight className="h-4 w-4" /></>
            ) : (
              "Path Complete!"
            )}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
