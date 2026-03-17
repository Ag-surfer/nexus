"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { LessonHeader } from "./lesson-header";
import { LessonSidebar } from "./lesson-sidebar";
import { LessonContent } from "./lesson-content";
import { TutorChat } from "./tutor-chat";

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

interface LearnLayoutProps {
  pathId: string;
  pathTitle: string;
  domain: string;
  lessons: LessonData[];
  currentLessonId?: string;
  initialMessages: { role: "user" | "assistant"; content: string }[];
  className?: string;
}

export function LearnLayout({
  pathId,
  pathTitle,
  domain,
  lessons,
  currentLessonId,
  initialMessages,
  className,
}: LearnLayoutProps) {
  const [activeLessonId, setActiveLessonId] = useState(currentLessonId ?? lessons[0]?.id);
  const [chatOpen, setChatOpen] = useState(false);
  const activeLesson = lessons.find((l) => l.id === activeLessonId);
  const completed = lessons.filter((l) => l.status === "completed").length;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Header — full width */}
      <LessonHeader
        pathTitle={pathTitle}
        domain={domain}
        completed={completed}
        total={lessons.length}
      />

      {/* Mobile: lesson path strip */}
      <LessonSidebar
        lessons={lessons}
        activeLessonId={activeLessonId}
        onSelect={setActiveLessonId}
        className="md:hidden"
      />

      {/* Main 3-column layout (desktop) */}
      <div className="hidden md:flex gap-0 min-h-[70vh]">
        {/* Column 1: Lesson path (fixed 220px) */}
        <div className="w-[220px] shrink-0 flex flex-col">
          <div
            className={cn(
              "flex-1 rounded-2xl overflow-y-auto",
              "bg-garden-surface/60 backdrop-blur-md",
              "border border-garden-border-subtle",
              "p-4",
            )}
          >
            <p className="font-sans text-[10px] text-garden-text-faint uppercase tracking-wider mb-4 px-1">
              Lesson Path
            </p>
            <LessonSidebar
              lessons={lessons}
              activeLessonId={activeLessonId}
              onSelect={setActiveLessonId}
            />
          </div>
        </div>

        {/* Vertical divider */}
        <div className="w-px mx-3 bg-garden-border-subtle self-stretch" />

        {/* Column 2: Lesson content (flexible) */}
        <div className="flex-1 min-w-0 flex flex-col">
          {activeLesson ? (
            <LessonContent
              pathId={pathId}
              lesson={activeLesson}
              onComplete={() => {
                const next = lessons.find((l) => l.order === activeLesson.order + 1);
                if (next) setActiveLessonId(next.id);
              }}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center rounded-2xl bg-garden-surface/60 border border-garden-border-subtle">
              <p className="text-sm text-garden-text-muted">Select a lesson to begin</p>
            </div>
          )}
        </div>

        {/* Vertical divider */}
        <div className="w-px mx-3 bg-garden-border-subtle self-stretch" />

        {/* Column 3: Chat panel (fixed 380px) */}
        <div className="w-[380px] shrink-0 flex flex-col">
          <TutorChat
            pathId={pathId}
            lessonId={activeLessonId}
            lessonTitle={activeLesson?.title ?? ""}
            initialMessages={initialMessages}
          />
        </div>
      </div>

      {/* Mobile: content area */}
      <div className="md:hidden flex flex-col gap-4">
        {activeLesson && (
          <LessonContent
            pathId={pathId}
            lesson={activeLesson}
            onComplete={() => {
              const next = lessons.find((l) => l.order === activeLesson.order + 1);
              if (next) setActiveLessonId(next.id);
            }}
          />
        )}
      </div>

      {/* Mobile chat FAB */}
      <motion.button
        whileTap={{ scale: 0.93 }}
        onClick={() => setChatOpen(!chatOpen)}
        className={cn(
          "fixed bottom-6 right-6 z-40 md:hidden",
          "flex h-14 w-14 items-center justify-center rounded-full",
          "bg-garden-gold text-garden-bg",
          "shadow-[0_4px_20px_rgba(212,168,67,0.4)]",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/50",
        )}
        aria-label={chatOpen ? "Close chat" : "Open tutor chat"}
      >
        {chatOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>

      {/* Mobile chat drawer */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-30 h-[78vh] md:hidden rounded-t-2xl overflow-hidden shadow-2xl"
          >
            <TutorChat
              pathId={pathId}
              lessonId={activeLessonId}
              lessonTitle={activeLesson?.title ?? ""}
              initialMessages={initialMessages}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
