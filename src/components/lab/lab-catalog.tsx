"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FlaskConical, Clock, Target, Sparkles, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LabTemplateInfo {
  id: string;
  name: string;
  domain: string;
  difficulty: number;
  estimated_minutes: number;
  description: string;
  objectives: { id: string; description: string; xp: number; hint: string }[];
  total_xp: number;
}

const domainConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  cs: { label: "CS", color: "text-garden-gold", bg: "bg-garden-gold-soft", border: "border-garden-gold/20" },
  infrastructure: { label: "Infra", color: "text-garden-cyan", bg: "bg-garden-cyan/10", border: "border-garden-cyan/20" },
  security: { label: "Security", color: "text-garden-rose", bg: "bg-garden-rose/10", border: "border-garden-rose/20" },
  "ai-ml": { label: "AI/ML", color: "text-garden-violet", bg: "bg-garden-violet/10", border: "border-garden-violet/20" },
};

const difficultyLabel = ["", "Beginner", "Easy", "Intermediate", "Advanced", "Expert"];

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export function LabCatalog({ templates }: { templates: LabTemplateInfo[] }) {
  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      {templates.map((template) => {
        const domain = domainConfig[template.domain] ?? domainConfig.cs;

        return (
          <Link key={template.id} href={`/labs/${template.id}`}>
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -3 }}
            className={cn(
              "relative group rounded-2xl p-5",
              "bg-garden-surface/75 backdrop-blur-md",
              "border",
              domain.border,
              "hover:border-opacity-50 transition-all cursor-pointer",
              "focus-within:ring-2 focus-within:ring-garden-gold/40",
            )}
          >
            {/* Domain badge */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", domain.bg)}>
                  <FlaskConical className={cn("h-4 w-4", domain.color)} />
                </div>
                <span className={cn("font-mono text-[10px] uppercase tracking-widest", domain.color)}>
                  {domain.label}
                </span>
              </div>
              <span className="font-mono text-[10px] text-garden-text-faint">
                {difficultyLabel[template.difficulty]}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-serif text-base font-bold text-garden-text mb-1">
              {template.name}
            </h3>
            <p className="text-xs text-garden-text-muted leading-relaxed mb-4">
              {template.description}
            </p>

            {/* Stats */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-garden-text-faint" />
                <span className="font-mono text-xs text-garden-text-muted">
                  {template.estimated_minutes}m
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-3 w-3 text-garden-text-faint" />
                <span className="font-mono text-xs text-garden-text-muted">
                  {template.objectives.length} objectives
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-garden-gold" />
                <span className="font-mono text-xs text-garden-gold">
                  {template.total_xp} XP
                </span>
              </div>
            </div>

            {/* Hover indicator */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronRight className="h-5 w-5 text-garden-text-faint" />
            </div>
          </motion.div>
          </Link>
        );
      })}
    </motion.div>
  );
}
