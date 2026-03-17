"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowUp, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Assessment {
  score: number;
  passed: boolean;
  feedback: string;
  strengths: string[];
  improvements: string[];
  xpEarned: number;
}

interface QuizResultsProps {
  assessment: Assessment;
  onContinue: () => void;
}

export function QuizResults({ assessment, onContinue }: QuizResultsProps) {
  useEffect(() => {
    toast(assessment.passed ? "Quiz Passed!" : "Keep trying!", {
      description: `Score: ${assessment.score}% · +${assessment.xpEarned} XP`,
    });
  }, [assessment.passed, assessment.score, assessment.xpEarned]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      {/* Score */}
      <div className="flex flex-col items-center gap-2 py-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={cn(
            "flex h-20 w-20 items-center justify-center rounded-full",
            assessment.passed ? "bg-garden-green-soft" : "bg-garden-gold-soft",
          )}
        >
          <span className={cn(
            "font-mono text-2xl font-bold",
            assessment.passed ? "text-garden-green" : "text-garden-gold",
          )}>
            {assessment.score}%
          </span>
        </motion.div>
        <span className={cn(
          "font-serif text-lg font-bold",
          assessment.passed ? "text-garden-green" : "text-garden-gold",
        )}>
          {assessment.passed ? "Passed!" : "Almost there!"}
        </span>

        {/* XP animation */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-1 text-garden-gold"
        >
          <Sparkles className="h-4 w-4" />
          <span className="font-mono text-sm font-semibold">+{assessment.xpEarned} XP</span>
        </motion.div>
      </div>

      {/* Feedback */}
      <p className="text-sm text-garden-text leading-relaxed">{assessment.feedback}</p>

      {/* Strengths */}
      {assessment.strengths.length > 0 && (
        <div>
          <h4 className="font-sans text-xs font-medium text-garden-green uppercase tracking-wider mb-1">
            Strengths
          </h4>
          <ul className="space-y-1">
            {assessment.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-garden-text">
                <CheckCircle2 className="h-3.5 w-3.5 text-garden-green shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {assessment.improvements.length > 0 && (
        <div>
          <h4 className="font-sans text-xs font-medium text-garden-gold uppercase tracking-wider mb-1">
            Growth Areas
          </h4>
          <ul className="space-y-1">
            {assessment.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-garden-text">
                <ArrowUp className="h-3.5 w-3.5 text-garden-gold shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-center pt-2">
        <button
          onClick={onContinue}
          className={cn(
            "rounded-xl px-6 py-2.5",
            "bg-garden-gold text-garden-bg text-sm font-medium",
            "hover:bg-garden-gold-dim transition-colors",
          )}
        >
          Continue
        </button>
      </div>
    </motion.div>
  );
}
