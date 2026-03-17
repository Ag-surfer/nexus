"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface XPToastProps {
  amount: number;
  id?: string | number;
  className?: string;
}

export function XPToast({ amount, id, className }: XPToastProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -20, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      onClick={() => id !== undefined && toast.dismiss(id)}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer",
        "bg-garden-surface border border-garden-gold/30",
        "shadow-lg shadow-garden-bg-deep/60",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <motion.div
        animate={{ rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.2, 1.1, 1.15, 1.05, 1] }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-garden-gold-soft shrink-0"
      >
        <Sparkles className="h-4 w-4 text-garden-gold" />
      </motion.div>

      <div className="flex flex-col min-w-0">
        <span className="font-mono text-sm font-semibold leading-tight text-shimmer">
          +{amount} XP
        </span>
        <span className="font-sans text-xs text-garden-text-muted">
          Keep growing your garden
        </span>
      </div>
    </motion.div>
  );
}
