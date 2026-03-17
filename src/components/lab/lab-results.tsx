"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Sparkles, RotateCcw, ArrowRight, Clock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ObjectiveResult {
  id: string;
  description: string;
  passed: boolean;
  xp: number;
}

interface ValidationResult {
  objectives: ObjectiveResult[];
  passed: number;
  total: number;
  score: number;
  totalXpEarned: number;
}

interface LabResultsProps {
  validation: ValidationResult;
  elapsed: number;
  onContinue: () => void;
  onRetry: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function LabResults({ validation, elapsed, onContinue, onRetry }: LabResultsProps) {
  const allPassed = validation.score === 100;

  useEffect(() => {
    toast.success(`Lab: ${validation.passed}/${validation.total} objectives`, {
      description: `+${validation.totalXpEarned} XP earned`,
    });
  }, [validation.passed, validation.total, validation.totalXpEarned]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "rounded-2xl p-6",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      {/* Header */}
      <div className="flex flex-col items-center gap-3 mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={cn(
            "flex h-16 w-16 items-center justify-center rounded-full",
            allPassed ? "bg-garden-green-soft" : "bg-garden-gold-soft",
          )}
        >
          <span className={cn(
            "font-mono text-2xl font-bold",
            allPassed ? "text-garden-green" : "text-garden-gold",
          )}>
            {validation.score}%
          </span>
        </motion.div>

        <h3 className="font-serif text-lg font-bold text-garden-text">
          {allPassed ? "Lab Complete!" : "Keep Going!"}
        </h3>

        <div className="flex items-center gap-3 text-garden-text-muted">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span className="font-mono text-xs">{formatTime(elapsed)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-garden-gold" />
            <span className="font-mono text-xs text-garden-gold">+{validation.totalXpEarned} XP</span>
          </div>
        </div>
      </div>

      {/* Objectives */}
      <ul className="space-y-2 mb-6">
        {validation.objectives.map((obj) => (
          <li key={obj.id} className="flex items-center gap-2">
            {obj.passed ? (
              <CheckCircle2 className="h-4 w-4 text-garden-green shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-garden-rose shrink-0" />
            )}
            <span className={cn("text-sm", obj.passed ? "text-garden-text" : "text-garden-text-muted")}>
              {obj.description}
            </span>
            {obj.passed && (
              <span className="font-mono text-xs text-garden-gold ml-auto">+{obj.xp}</span>
            )}
          </li>
        ))}
      </ul>

      {/* Actions */}
      <div className="flex items-center gap-3 justify-center">
        {!allPassed && (
          <button
            onClick={onRetry}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2.5",
              "bg-garden-surface border border-garden-border-subtle",
              "text-sm text-garden-text-muted hover:text-garden-text transition-colors",
            )}
          >
            <RotateCcw className="h-4 w-4" />
            Retry
          </button>
        )}
        <button
          onClick={onContinue}
          className={cn(
            "flex items-center gap-2 rounded-xl px-5 py-2.5",
            "bg-garden-gold text-garden-bg text-sm font-medium",
            "hover:bg-garden-gold-dim transition-colors",
          )}
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}
