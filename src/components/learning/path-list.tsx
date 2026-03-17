"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PathData {
  id: string;
  title: string;
  domain: string;
  difficulty: string;
  lessonsCompleted: number;
  totalLessons: number;
}

const domainColor: Record<string, { dot: string; bar: string; label: string }> = {
  cs: { dot: "bg-garden-gold", bar: "bg-garden-gold", label: "Computer Science" },
  infrastructure: { dot: "bg-garden-cyan", bar: "bg-garden-cyan", label: "Infrastructure" },
  security: { dot: "bg-garden-rose", bar: "bg-garden-rose", label: "Security" },
  "ai-ml": { dot: "bg-garden-violet", bar: "bg-garden-violet", label: "AI / ML" },
};

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export function PathList({ paths }: { paths: PathData[] }) {
  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className="grid gap-4"
    >
      {paths.map((path) => {
        const domain = domainColor[path.domain] ?? domainColor.cs;
        const progress = path.totalLessons > 0 ? (path.lessonsCompleted / path.totalLessons) * 100 : 0;

        return (
          <motion.div key={path.id} variants={itemVariants}>
            <Link href={`/learn/${path.id}`}>
              <div
                className={cn(
                  "flex items-center gap-4 rounded-2xl p-5",
                  "bg-garden-surface/75 backdrop-blur-md",
                  "border border-garden-border-subtle",
                  "hover:border-garden-gold/25 transition-colors cursor-pointer",
                )}
              >
                <span className={cn("h-3 w-3 shrink-0 rounded-full", domain.dot)} />

                <div className="flex-1 min-w-0">
                  <p className="font-sans text-base font-medium text-garden-text truncate">
                    {path.title}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="font-mono text-xs text-garden-text-muted">{domain.label}</span>
                    <span className="text-garden-text-faint">·</span>
                    <span className="font-mono text-xs text-garden-text-muted">
                      {path.lessonsCompleted}/{path.totalLessons} lessons
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-garden-bg-deep overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-500", domain.bar)}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <ChevronRight className="h-5 w-5 text-garden-text-faint shrink-0" />
              </div>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
