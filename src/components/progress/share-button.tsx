"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Download, Copy, Camera, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  level: number;
  title: string;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  totalLessons: number;
  totalLabs: number;
  totalHours: number;
  totalReviews: number;
  achievementCount: number;
  domains: { name: string; emoji: string; pathCount: number }[];
  className?: string;
}

export function ShareButton({
  level,
  title,
  totalXp,
  currentStreak,
  longestStreak,
  totalLessons,
  totalLabs,
  totalHours,
  totalReviews,
  achievementCount,
  domains,
  className,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [showTip, setShowTip] = useState(false);

  function buildTextSummary(): string {
    const date = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const domainLine =
      domains.length > 0
        ? domains.map((d) => `${d.emoji} ${d.name} ×${d.pathCount}`).join("  ")
        : "None yet";

    return [
      `📊 NEXUS Learning Stats — ${date}`,
      ``,
      `⚡ Level ${level} — ${title}`,
      `✦  ${totalXp.toLocaleString()} XP total`,
      ``,
      `🔥 Streak       ${currentStreak} days (best: ${longestStreak})`,
      `📚 Lessons      ${totalLessons} completed`,
      `🧪 Labs         ${totalLabs} completed`,
      `⏱  Hours        ${totalHours}h studied`,
      `🧠 Reviews      ${totalReviews} completed`,
      `🏆 Achievements ${achievementCount} earned`,
      ``,
      `🌿 Domains: ${domainLine}`,
      ``,
      `nexus.dev`,
    ].join("\n");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildTextSummary());
      setCopied(true);
      toast.success("Stats copied to clipboard!", {
        description: "Paste anywhere to share your progress.",
        duration: 3000,
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  }

  function handleScreenshot() {
    setShowTip((v) => !v);
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <Share2 className="h-4 w-4 text-garden-text-muted" />
        <span className="font-sans text-xs uppercase tracking-wider text-garden-text-muted">
          Share your stats
        </span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {/* Copy Stats */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ y: -1 }}
          onClick={handleCopy}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl",
            "bg-garden-surface border border-garden-border-subtle",
            "hover:border-garden-gold/30 hover:bg-garden-surface-hover",
            "transition-colors duration-200",
            "font-sans text-sm text-garden-text",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/40",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Check className="h-4 w-4 text-garden-green" />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Copy className="h-4 w-4 text-garden-text-muted" />
              </motion.span>
            )}
          </AnimatePresence>
          {copied ? "Copied!" : "Copy Stats"}
        </motion.button>

        {/* Screenshot tip */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ y: -1 }}
          onClick={handleScreenshot}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl",
            "bg-garden-gold-soft border border-garden-gold/20",
            "hover:border-garden-gold/40 hover:bg-garden-gold/15",
            "transition-colors duration-200",
            "font-sans text-sm text-garden-gold",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/40",
          )}
        >
          <Camera className="h-4 w-4" />
          Screenshot
        </motion.button>

        {/* Print / Download */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ y: -1 }}
          onClick={() => window.print()}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl",
            "bg-garden-surface border border-garden-border-subtle",
            "hover:border-garden-border hover:bg-garden-surface-hover",
            "transition-colors duration-200",
            "font-sans text-sm text-garden-text-muted",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/40",
          )}
        >
          <Download className="h-4 w-4" />
          Print / Save
        </motion.button>
      </div>

      <AnimatePresence>
        {showTip && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="font-sans text-xs text-garden-text-muted bg-garden-surface/60 border border-garden-border-subtle rounded-xl px-3 py-2"
          >
            On Mac: <span className="font-mono text-garden-gold">⌘ Shift 4</span> then drag over the
            card. On Windows: <span className="font-mono text-garden-gold">Win + Shift + S</span>.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
