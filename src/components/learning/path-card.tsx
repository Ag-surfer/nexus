"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ChevronRight, Gauge, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TiltCard } from "@/lib/animations";

interface PathData {
  id: string;
  title: string;
  domain: string;
  difficulty: string;
  estimatedHours: number;
  lessonsCompleted: number;
  totalLessons: number;
  status: string;
  startedAt: string | null;
}

const DOMAIN_STYLES: Record<string, { accent: string; ring: string; badge: string; label: string }> = {
  cs: { accent: "border-l-garden-gold", ring: "var(--color-garden-gold)", badge: "bg-garden-gold/10 text-garden-gold", label: "Computer Science" },
  infrastructure: { accent: "border-l-garden-cyan", ring: "var(--color-garden-cyan)", badge: "bg-garden-cyan/10 text-garden-cyan", label: "Infrastructure" },
  security: { accent: "border-l-garden-rose", ring: "var(--color-garden-rose)", badge: "bg-garden-rose/10 text-garden-rose", label: "Security" },
  "ai-ml": { accent: "border-l-garden-violet", ring: "var(--color-garden-violet)", badge: "bg-garden-violet/10 text-garden-violet", label: "AI / ML" },
};

const DIFFICULTY_LABEL: Record<string, { label: string; color: string }> = {
  "1": { label: "Beginner", color: "text-garden-green" },
  "2": { label: "Intermediate", color: "text-garden-gold" },
  "3": { label: "Advanced", color: "text-garden-rose" },
  beginner: { label: "Beginner", color: "text-garden-green" },
  intermediate: { label: "Intermediate", color: "text-garden-gold" },
  advanced: { label: "Advanced", color: "text-garden-rose" },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" as const },
  }),
};

export function PathCard({ path, index }: { path: PathData; index: number }) {
  const domain = DOMAIN_STYLES[path.domain] ?? DOMAIN_STYLES.cs;
  const difficulty = DIFFICULTY_LABEL[path.difficulty] ?? DIFFICULTY_LABEL["1"];
  const progress = path.totalLessons > 0 ? (path.lessonsCompleted / path.totalLessons) * 100 : 0;
  const isComplete = path.status === "completed";
  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
    >
      <TiltCard tiltStrength={4}>
      <Link href={`/learn/${path.id}`}>
        <div
          className={cn(
            "flex items-center gap-4 rounded-2xl p-5 border-l-4",
            "bg-garden-surface/75 backdrop-blur-md",
            "border border-garden-border-subtle",
            "hover:border-garden-gold/25 transition-all duration-200 cursor-pointer",
            "group",
            domain.accent,
          )}
        >
          {/* Progress ring */}
          <div className="relative shrink-0">
            <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22" cy="22" r={radius}
                fill="none"
                stroke="var(--color-garden-bg)"
                strokeWidth="3"
              />
              <motion.circle
                cx="22" cy="22" r={radius}
                fill="none"
                stroke={domain.ring}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - progress / 100) }}
                transition={{ duration: 0.8, delay: index * 0.06 + 0.2, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              {isComplete ? (
                <CheckCircle2 className="h-4 w-4 text-garden-green" />
              ) : (
                <span className="font-mono text-[10px] font-bold text-garden-text-muted">
                  {Math.round(progress)}%
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="font-sans text-base font-medium text-garden-text truncate group-hover:text-garden-gold transition-colors duration-200">
              {path.title}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              {/* Domain badge */}
              <span className={cn(
                "font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full",
                domain.badge,
              )}>
                {domain.label}
              </span>

              {/* Difficulty */}
              <span className={cn("font-mono text-[10px] uppercase tracking-wider", difficulty.color)}>
                <Gauge className="inline h-2.5 w-2.5 mr-0.5 relative -top-px" />
                {difficulty.label}
              </span>

              {/* Time estimate */}
              {path.estimatedHours > 0 && (
                <span className="font-mono text-[10px] text-garden-text-faint">
                  <Clock className="inline h-2.5 w-2.5 mr-0.5 relative -top-px" />
                  {path.estimatedHours}h
                </span>
              )}
            </div>

            {/* Lesson progress text */}
            <p className="font-mono text-xs text-garden-text-muted mt-1.5">
              {path.lessonsCompleted}/{path.totalLessons} lessons
              {isComplete && <span className="text-garden-green ml-1.5">Complete</span>}
            </p>
          </div>

          <ChevronRight className="h-5 w-5 text-garden-text-faint shrink-0 group-hover:text-garden-gold transition-colors" />
        </div>
      </Link>
      </TiltCard>
    </motion.div>
  );
}
