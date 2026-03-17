"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Lock,
  CheckCircle2,
  BookOpen,
  Code,
  FlaskConical,
  Brain,
  Shield,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface LessonItem {
  id: string;
  title: string;
  type: string;
  order: number;
  status: string;
  xpReward?: number;
}

const typeIcon: Record<string, LucideIcon> = {
  concept: BookOpen,
  tutorial: Code,
  lab: FlaskConical,
  quiz: Brain,
  checkpoint: Shield,
};

const typeLabel: Record<string, string> = {
  concept: "CONCEPT",
  tutorial: "TUTORIAL",
  lab: "LAB",
  quiz: "QUIZ",
  checkpoint: "CHECK",
};

const typeColor: Record<string, string> = {
  concept: "text-garden-gold",
  tutorial: "text-garden-cyan",
  lab: "text-garden-green",
  quiz: "text-garden-violet",
  checkpoint: "text-garden-rose",
};

interface LessonSidebarProps {
  lessons: LessonItem[];
  activeLessonId?: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function LessonSidebar({
  lessons,
  activeLessonId,
  onSelect,
  className,
}: LessonSidebarProps) {
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeLessonId]);

  return (
    <div className={cn("relative", className)}>
      {/* Mobile: horizontal scrollable strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 md:hidden scrollbar-thin">
        {lessons.map((lesson, i) => {
          const isActive = lesson.id === activeLessonId;
          const isClickable = lesson.status !== "locked";
          const TypeIcon = typeIcon[lesson.type] ?? BookOpen;

          return (
            <motion.button
              key={lesson.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => isClickable && onSelect(lesson.id)}
              disabled={!isClickable}
              className={cn(
                "flex flex-col items-center gap-1 shrink-0 px-3 py-2 rounded-xl transition-colors",
                isActive
                  ? "bg-garden-gold-soft border border-garden-gold/40"
                  : "bg-garden-surface/50 border border-transparent",
                !isClickable && "opacity-40 cursor-not-allowed",
                isClickable && !isActive && "hover:bg-garden-surface-hover cursor-pointer",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full",
                  lesson.status === "completed"
                    ? "bg-garden-green text-garden-bg"
                    : lesson.status === "locked"
                      ? "bg-garden-surface-raised text-garden-text-faint"
                      : isActive
                        ? "bg-garden-gold text-garden-bg"
                        : "bg-garden-surface-raised border border-garden-border",
                )}
              >
                {lesson.status === "completed" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : lesson.status === "locked" ? (
                  <Lock className="h-3 w-3" />
                ) : (
                  <TypeIcon className="h-4 w-4" />
                )}
              </div>
              <span className="font-mono text-[9px] text-garden-text-muted">{lesson.order}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Desktop: vertical lesson path */}
      <div className="hidden md:flex flex-col gap-0">
        {lessons.map((lesson, i) => {
          const isActive = lesson.id === activeLessonId;
          const isClickable = lesson.status !== "locked";
          const isCompleted = lesson.status === "completed";
          const isLocked = lesson.status === "locked";
          const isInProgress = lesson.status === "in_progress";
          const TypeIcon = typeIcon[lesson.type] ?? BookOpen;
          const tColor = typeColor[lesson.type] ?? "text-garden-gold";
          const isLast = i === lessons.length - 1;

          return (
            <div key={lesson.id} ref={isActive ? activeRef : null} className="flex gap-0">
              {/* Connector column */}
              <div className="flex flex-col items-center w-14 shrink-0">
                {/* Node */}
                <motion.button
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: i * 0.05,
                    type: "spring",
                    stiffness: 300,
                    damping: 22,
                  }}
                  whileHover={isClickable ? { scale: 1.08 } : {}}
                  whileTap={isClickable ? { scale: 0.95 } : {}}
                  onClick={() => isClickable && onSelect(lesson.id)}
                  disabled={!isClickable}
                  aria-label={`${lesson.title} — ${lesson.status}`}
                  className={cn(
                    "relative flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/50",
                    isActive ? "h-14 w-14" : "h-12 w-12",
                    isActive && "ring-2 ring-garden-gold ring-offset-2 ring-offset-garden-bg",
                    isCompleted &&
                      "bg-garden-green shadow-[0_0_12px_rgba(74,157,110,0.4)]",
                    isInProgress &&
                      "bg-garden-surface-raised border-2 border-garden-green shadow-[0_0_8px_rgba(74,157,110,0.2)]",
                    !isCompleted && !isInProgress && !isLocked &&
                      "bg-garden-surface-raised border-2 border-garden-border hover:border-garden-gold/60",
                    isLocked && "bg-garden-surface border border-garden-border-subtle opacity-40",
                    !isClickable && "cursor-not-allowed",
                    isClickable && "cursor-pointer",
                  )}
                >
                  {isCompleted && (
                    <CheckCircle2 className="h-5 w-5 text-garden-bg" />
                  )}
                  {isLocked && (
                    <Lock className="h-4 w-4 text-garden-text-faint" />
                  )}
                  {isInProgress && (
                    <>
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-garden-green"
                        animate={{ scale: [1, 1.25, 1], opacity: [1, 0, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <Play className="h-4 w-4 text-garden-green fill-current" />
                    </>
                  )}
                  {!isCompleted && !isLocked && !isInProgress && (
                    <TypeIcon className={cn("h-4 w-4", tColor)} />
                  )}
                </motion.button>

                {/* Connecting line */}
                {!isLast && (
                  <div
                    className={cn(
                      "w-0.5 flex-1 min-h-[20px] my-1 rounded-full transition-colors duration-300",
                      isCompleted ? "bg-garden-green/50" : "bg-garden-border-subtle",
                    )}
                  />
                )}
              </div>

              {/* Label column */}
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 + 0.1 }}
                className={cn(
                  "flex flex-col justify-center pb-5 pt-1 pl-2 min-w-0",
                  isLast && "pb-1",
                  isActive ? "pt-1.5" : "",
                )}
              >
                <span
                  className={cn(
                    "font-sans text-sm leading-snug truncate transition-colors",
                    isActive
                      ? "text-garden-text font-semibold"
                      : isLocked
                        ? "text-garden-text-faint"
                        : "text-garden-text-muted hover:text-garden-text",
                  )}
                >
                  {lesson.title}
                </span>

                <div className="flex items-center gap-2 mt-0.5">
                  <span className={cn("font-mono text-[9px] uppercase tracking-wider", tColor)}>
                    {typeLabel[lesson.type] ?? lesson.type.toUpperCase()}
                  </span>
                  {isCompleted && (lesson.xpReward ?? 0) > 0 && (
                    <span className="font-mono text-[9px] text-garden-gold bg-garden-gold-soft px-1.5 py-0.5 rounded-full">
                      +{lesson.xpReward} XP
                    </span>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
