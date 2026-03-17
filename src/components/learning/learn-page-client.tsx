"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, CheckCircle2, GraduationCap, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { StartPathDialog } from "./start-path-dialog";
import { PathCard } from "./path-card";
import { DomainDiscovery } from "./domain-discovery";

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

interface LearnPageClientProps {
  paths: PathData[];
  stats: {
    totalPaths: number;
    completedPaths: number;
    totalLessonsCompleted: number;
    totalLessons: number;
  };
  unexploredDomains: string[];
}

const DOMAIN_TABS = [
  { key: "all", label: "All Paths" },
  { key: "cs", label: "CS" },
  { key: "infrastructure", label: "Infra" },
  { key: "security", label: "Security" },
  { key: "ai-ml", label: "AI / ML" },
] as const;

const statVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

export function LearnPageClient({ paths, stats, unexploredDomains }: LearnPageClientProps) {
  const [activeTab, setActiveTab] = useState<string>("all");

  const filtered = activeTab === "all" ? paths : paths.filter((p) => p.domain === activeTab);
  const overallProgress = stats.totalLessons > 0 ? Math.round((stats.totalLessonsCompleted / stats.totalLessons) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-garden-text">Learning Paths</h1>
          <p className="text-sm text-garden-text-muted mt-1">Your growing curriculum</p>
        </div>
        <StartPathDialog />
      </div>

      {/* Stats row */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {[
          { icon: Layers, label: "Paths", value: stats.totalPaths, color: "text-garden-gold" },
          { icon: CheckCircle2, label: "Completed", value: stats.completedPaths, color: "text-garden-green" },
          { icon: BookOpen, label: "Lessons Done", value: stats.totalLessonsCompleted, color: "text-garden-cyan" },
          { icon: GraduationCap, label: "Progress", value: `${overallProgress}%`, color: "text-garden-violet" },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            variants={statVariants}
            className={cn(
              "flex items-center gap-3 rounded-xl p-3",
              "bg-garden-surface/75 backdrop-blur-md",
              "border border-garden-border-subtle",
            )}
          >
            <stat.icon className={cn("h-4 w-4 shrink-0", stat.color)} />
            <div>
              <p className="font-mono text-lg font-bold text-garden-text leading-none">{stat.value}</p>
              <p className="font-sans text-[10px] text-garden-text-muted mt-0.5">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Domain tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-thin">
        {DOMAIN_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const count = tab.key === "all" ? paths.length : paths.filter((p) => p.domain === tab.key).length;
          if (tab.key !== "all" && count === 0) return null;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "text-garden-text"
                  : "text-garden-text-muted hover:text-garden-text",
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="learn-tab-bg"
                  className="absolute inset-0 rounded-lg bg-garden-surface border border-garden-border-subtle"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              <span className={cn(
                "relative z-10 font-mono text-[10px] rounded-full px-1.5 py-0.5",
                isActive ? "bg-garden-bg text-garden-text-muted" : "text-garden-text-faint",
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Path cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="grid gap-4"
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-garden-text-muted">
                No paths in this domain yet
              </p>
              <StartPathDialog variant="cta" />
            </div>
          ) : (
            filtered.map((path, i) => (
              <PathCard key={path.id} path={path} index={i} />
            ))
          )}
        </motion.div>
      </AnimatePresence>

      {/* Discover new domains */}
      {unexploredDomains.length > 0 && (
        <>
          <div className="section-separator" />
          <DomainDiscovery domains={unexploredDomains} />
        </>
      )}
    </div>
  );
}
