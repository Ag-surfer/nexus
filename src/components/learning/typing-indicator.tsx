"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TypingIndicatorProps {
  className?: string;
}

export function TypingIndicator({ className }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className={cn("flex items-start gap-2.5", className)}
    >
      {/* SOCRATES mini avatar */}
      <div
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
          "bg-garden-green/15 border border-garden-green/25",
        )}
      >
        <span className="font-mono text-[9px] font-bold text-garden-green">S</span>
      </div>

      {/* Typing dots bubble */}
      <div
        className={cn(
          "flex items-center gap-1.5 rounded-2xl rounded-tl-md px-4 py-3",
          "bg-garden-surface border-l-2 border-l-garden-green/40 border border-garden-border-subtle",
        )}
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-garden-green/60"
            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              delay: i * 0.18,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
