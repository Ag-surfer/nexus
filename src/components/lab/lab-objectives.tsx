"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, Loader2, Clock, Trash2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface LabObjective {
  id: string;
  description: string;
  xp: number;
  hint: string;
}

interface ObjectiveResult {
  id: string;
  passed: boolean;
}

interface ValidationResult {
  objectives: ObjectiveResult[];
}

interface LabObjectivesProps {
  objectives: LabObjective[];
  validation: ValidationResult | null;
  elapsed: number;
  isValidating: boolean;
  onValidate: () => void;
  onDestroy: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function LabObjectives({
  objectives,
  validation,
  elapsed,
  isValidating,
  onValidate,
  onDestroy,
}: LabObjectivesProps) {
  const resultMap = new Map(validation?.objectives.map((o) => [o.id, o.passed]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl p-4",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-serif text-sm font-semibold text-garden-text">Objectives</h3>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-garden-text-muted">
            <Clock className="h-3 w-3" />
            <span className="font-mono text-xs">{formatTime(elapsed)}</span>
          </div>
        </div>
      </div>

      <ul className="space-y-2 mb-4">
        {objectives.map((obj) => {
          const passed = resultMap.get(obj.id);
          return (
            <li key={obj.id} className="flex items-start gap-2">
              {passed === true ? (
                <CheckCircle2 className="h-4 w-4 text-garden-green shrink-0 mt-0.5" />
              ) : passed === false ? (
                <Circle className="h-4 w-4 text-garden-rose shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-4 w-4 text-garden-text-faint shrink-0 mt-0.5" />
              )}
              <div>
                <span className={cn(
                  "text-sm",
                  passed === true ? "text-garden-green" : "text-garden-text",
                )}>
                  {obj.description}
                </span>
                <span className="font-mono text-xs text-garden-text-faint ml-2">{obj.xp} XP</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2">
        <button
          onClick={onValidate}
          disabled={isValidating}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2",
            "bg-garden-gold text-garden-bg text-sm font-medium",
            "hover:bg-garden-gold-dim transition-colors",
            "disabled:opacity-50",
          )}
        >
          {isValidating ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Checking...</>
          ) : (
            <><Shield className="h-4 w-4" /> Check My Work</>
          )}
        </button>
        <button
          onClick={onDestroy}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-garden-text-muted hover:text-garden-rose transition-colors"
        >
          <Trash2 className="h-3 w-3" /> End Lab
        </button>
      </div>
    </motion.div>
  );
}
