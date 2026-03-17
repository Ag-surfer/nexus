"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const DOMAIN_ACCENTS: Record<string, string> = {
  cs: "border-garden-gold/40",
  infrastructure: "border-garden-cyan/40",
  security: "border-garden-rose/40",
  "ai-ml": "border-garden-violet/40",
};

interface ReviewCardProps {
  question: string;
  answer: string;
  hint?: string | null;
  domain: string;
  topic: string;
  isFlipped: boolean;
  onFlip: () => void;
  className?: string;
}

export function ReviewCard({
  question,
  answer,
  hint,
  domain,
  topic,
  isFlipped,
  onFlip,
  className,
}: ReviewCardProps) {
  const [showHint, setShowHint] = useState(false);
  const accent = DOMAIN_ACCENTS[domain] ?? "border-garden-border-subtle";

  return (
    <div className={cn("perspective-[1200px] w-full max-w-lg mx-auto", className)}>
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 25 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full min-h-[280px] cursor-pointer"
        onClick={onFlip}
      >
        {/* Front */}
        <div
          className={cn(
            "absolute inset-0 backface-hidden rounded-2xl p-6",
            "bg-garden-surface/75 backdrop-blur-md border-2",
            accent,
            "flex flex-col justify-between",
          )}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] uppercase tracking-wider text-garden-text-muted">
                {topic}
              </span>
              <span className={cn(
                "font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full",
                domain === "cs" && "bg-garden-gold/10 text-garden-gold",
                domain === "infrastructure" && "bg-garden-cyan/10 text-garden-cyan",
                domain === "security" && "bg-garden-rose/10 text-garden-rose",
                domain === "ai-ml" && "bg-garden-violet/10 text-garden-violet",
              )}>
                {domain}
              </span>
            </div>

            <p className="font-serif text-lg font-medium text-garden-text leading-relaxed">
              {question}
            </p>
          </div>

          <div className="flex items-center justify-between mt-4">
            {hint && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowHint(!showHint); }}
                className="flex items-center gap-1.5 text-xs text-garden-text-muted hover:text-garden-text transition-colors"
              >
                <Eye className="h-3.5 w-3.5" />
                {showHint ? hint : "Show hint"}
              </button>
            )}
            <div className="flex items-center gap-1 text-xs text-garden-text-faint ml-auto">
              <RotateCcw className="h-3 w-3" />
              <span>Tap to flip</span>
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className={cn(
            "absolute inset-0 backface-hidden rounded-2xl p-6",
            "bg-garden-surface/75 backdrop-blur-md border-2",
            accent,
            "flex flex-col justify-between",
            "[transform:rotateY(180deg)]",
          )}
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-garden-gold mb-4 block">
              Answer
            </span>
            <p className="font-sans text-base text-garden-text leading-relaxed">
              {answer}
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs text-garden-text-faint mt-4">
            <RotateCcw className="h-3 w-3" />
            <span>Tap to flip back</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
