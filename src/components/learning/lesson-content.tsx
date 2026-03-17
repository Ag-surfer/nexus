"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Code,
  FlaskConical,
  Brain,
  Target,
  Loader2,
  CheckCircle2,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { parseMarkdown } from "@/lib/markdown";
import { QuizInline } from "./quiz-inline";
import { LessonCompleteDialog } from "./lesson-complete-dialog";
import { LabPanel } from "@/components/lab/lab-panel";
import { VisualizeButton } from "./visualize-button";
import { emitRefreshSidebar } from "@/lib/events";

interface LessonData {
  id: string;
  title: string;
  type: string;
  order: number;
  status: string;
  objectives: string[];
  xpReward: number;
  masteryScore: number | null;
  contentJson: Record<string, unknown> | null;
}

const typeConfig: Record<
  string,
  {
    icon: typeof BookOpen;
    label: string;
    badge: string;
    banner: string;
    iconBg: string;
  }
> = {
  concept: {
    icon: BookOpen,
    label: "Concept Lesson",
    badge: "text-garden-gold bg-garden-gold-soft border-garden-gold/25",
    banner: "from-garden-gold/10 via-garden-gold/4 to-transparent border-garden-gold/15",
    iconBg: "bg-garden-gold/15 text-garden-gold",
  },
  tutorial: {
    icon: Code,
    label: "Hands-on Tutorial",
    badge: "text-garden-cyan bg-garden-cyan/10 border-garden-cyan/20",
    banner: "from-garden-cyan/10 via-garden-cyan/4 to-transparent border-garden-cyan/15",
    iconBg: "bg-garden-cyan/15 text-garden-cyan",
  },
  lab: {
    icon: FlaskConical,
    label: "Lab Exercise",
    badge: "text-garden-green bg-garden-green-soft border-garden-green/25",
    banner: "from-garden-green/10 via-garden-green/4 to-transparent border-garden-green/15",
    iconBg: "bg-garden-green-soft text-garden-green",
  },
  quiz: {
    icon: Brain,
    label: "Knowledge Check",
    badge: "text-garden-violet bg-garden-violet/10 border-garden-violet/20",
    banner: "from-garden-violet/10 via-garden-violet/4 to-transparent border-garden-violet/15",
    iconBg: "bg-garden-violet/15 text-garden-violet",
  },
  checkpoint: {
    icon: Brain,
    label: "Checkpoint",
    badge: "text-garden-rose bg-garden-rose/10 border-garden-rose/20",
    banner: "from-garden-rose/10 via-garden-rose/4 to-transparent border-garden-rose/15",
    iconBg: "bg-garden-rose/10 text-garden-rose",
  },
};

interface LessonContentProps {
  pathId: string;
  lesson: LessonData;
  onComplete: () => void;
  className?: string;
}

export function LessonContent({ pathId, lesson, onComplete, className }: LessonContentProps) {
  const [completing, setCompleting] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [completionData, setCompletionData] = useState<{
    xpEarned: number;
    newAchievements: { id: string; title: string; icon: string; rarity: string }[];
    nextLessonId: string | null;
  } | null>(null);

  const config = typeConfig[lesson.type] ?? typeConfig.concept;
  const Icon = config.icon;

  async function handleComplete(masteryScore?: number) {
    setCompleting(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masteryScore: masteryScore ?? 80 }),
      });
      const data = await res.json();
      if (res.ok) {
        setCompletionData(data);
        setShowComplete(true);
        toast.success("Lesson Complete!", { description: `+${data.xpEarned} XP earned` });
        emitRefreshSidebar();
      }
    } finally {
      setCompleting(false);
    }
  }

  async function markInProgress() {
    if (lesson.status === "available") {
      await fetch(`/api/lessons/${lesson.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_progress" }),
      });
    }
  }

  return (
    <motion.div
      key={lesson.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      onAnimationComplete={markInProgress}
      className={cn(
        "flex-1 rounded-2xl overflow-hidden",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        className,
      )}
    >
      {/* Type banner */}
      <div
        className={cn(
          "flex items-center gap-4 px-6 py-5 bg-gradient-to-r border-b",
          config.banner,
        )}
      >
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl shrink-0", config.iconBg)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-serif text-xl font-bold text-garden-text truncate">
            {lesson.title}
          </h2>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-wider border rounded-full px-2 py-0.5",
                config.badge,
              )}
            >
              {config.label}
            </span>
            <span className="font-mono text-xs text-garden-gold">
              +{lesson.xpReward} XP
            </span>
          </div>
        </div>

        {lesson.status === "completed" && (
          <div className="flex items-center gap-1.5 shrink-0">
            <CheckCircle2 className="h-4 w-4 text-garden-green" />
            <span className="font-mono text-xs text-garden-green">
              {lesson.masteryScore != null ? `${lesson.masteryScore}%` : "Done"}
            </span>
          </div>
        )}
      </div>

      {/* Content body */}
      <div className="p-6 space-y-5">
        {/* Objectives */}
        {lesson.objectives.length > 0 && (
          <div className="rounded-xl bg-garden-bg-deep border border-garden-border-subtle p-4">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-3.5 w-3.5 text-garden-gold" />
              <span className="font-sans text-xs font-semibold text-garden-text-muted uppercase tracking-wider">
                Learning Objectives
              </span>
            </div>
            <ul className="space-y-2">
              {lesson.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-garden-text">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-garden-green shrink-0" />
                  {obj}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Content by type */}
        {(lesson.type === "concept" || lesson.type === "tutorial") && (
          <>
            <div className="prose-sm text-garden-text leading-relaxed">
              {lesson.contentJson?.content
                ? parseMarkdown(lesson.contentJson.content as string)
                : (
                  <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <div className="h-12 w-12 rounded-2xl bg-garden-surface-raised flex items-center justify-center">
                      <Icon className={cn("h-6 w-6", config.iconBg.includes("gold") ? "text-garden-gold" : "text-garden-cyan")} />
                    </div>
                    <p className="text-garden-text-muted italic text-sm max-w-xs">
                      Ask SOCRATES to teach you this lesson using the chat panel on the right.
                    </p>
                  </div>
                )}
            </div>
            <VisualizeButton concept={lesson.title} pathId={pathId} lessonId={lesson.id} />
          </>
        )}

        {lesson.type === "lab" && (
          <div className="rounded-xl overflow-hidden border border-garden-green/20 bg-garden-bg-deep">
            {/* Lab header bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-garden-surface border-b border-garden-border-subtle">
              <Terminal className="h-4 w-4 text-garden-green" />
              <span className="font-mono text-xs text-garden-text-muted">Interactive Lab Environment</span>
              <div className="ml-auto flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-garden-rose/60" />
                <span className="h-3 w-3 rounded-full bg-garden-gold/60" />
                <span className="h-3 w-3 rounded-full bg-garden-green/60" />
              </div>
            </div>
            <div className="p-4">
              <LabPanel
                lessonId={lesson.id}
                templateId={(lesson.contentJson?.labTemplateId as string) ?? null}
                readme={null}
                onComplete={(score) => handleComplete(score)}
              />
            </div>
          </div>
        )}

        {(lesson.type === "quiz" || lesson.type === "checkpoint") && (
          <QuizInline
            pathId={pathId}
            lessonId={lesson.id}
            topic={lesson.title}
            objectives={lesson.objectives}
            onComplete={(score) => handleComplete(score)}
          />
        )}

        {/* Complete button */}
        {lesson.status !== "completed" &&
          lesson.type !== "quiz" &&
          lesson.type !== "checkpoint" &&
          lesson.type !== "lab" && (
            <div className="flex justify-end pt-2">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleComplete()}
                disabled={completing || lesson.status === "locked"}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-6 py-3",
                  "bg-garden-gold text-garden-bg text-sm font-semibold",
                  "shadow-[0_4px_12px_rgba(212,168,67,0.3)]",
                  "hover:bg-garden-gold-dim hover:shadow-[0_6px_18px_rgba(212,168,67,0.4)]",
                  "transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/50",
                )}
              >
                {completing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Mark Complete
              </motion.button>
            </div>
          )}
      </div>

      {showComplete && completionData && (
        <LessonCompleteDialog
          xpEarned={completionData.xpEarned}
          achievements={completionData.newAchievements}
          hasNextLesson={!!completionData.nextLessonId}
          onContinue={() => {
            setShowComplete(false);
            onComplete();
          }}
          onClose={() => setShowComplete(false)}
        />
      )}
    </motion.div>
  );
}
