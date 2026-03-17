"use client";

import { motion } from "framer-motion";
import { GitBranch, FileText, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface NoteCardData {
  id: string;
  title: string;
  content: string;
  type: string;
  domain: string | null;
  pathTitle: string | null;
  tags: string[] | null;
  confidence: number;
  createdAt: string;
  updatedAt: string;
}

interface NoteCardProps {
  note: NoteCardData;
  index: number;
  onClick: (note: NoteCardData) => void;
  className?: string;
}

const domainAccent: Record<string, string> = {
  cs: "text-garden-gold border-garden-gold/20 bg-garden-gold/10",
  infrastructure: "text-garden-cyan border-garden-cyan/20 bg-garden-cyan/10",
  security: "text-garden-rose border-garden-rose/20 bg-garden-rose/10",
  "ai-ml": "text-garden-violet border-garden-violet/20 bg-garden-violet/10",
};

const domainGlow: Record<string, string> = {
  cs: "bg-garden-gold-soft",
  infrastructure: "bg-garden-cyan/10",
  security: "bg-garden-rose/10",
  "ai-ml": "bg-garden-violet/10",
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function NoteCard({ note, index, onClick, className }: NoteCardProps) {
  const isDiagram = note.type === "diagram";
  const domain = note.domain ?? "cs";
  const accentClass = domainAccent[domain] ?? domainAccent.cs;
  const glowClass = domainGlow[domain] ?? domainGlow.cs;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(note)}
      className={cn(
        "relative overflow-hidden rounded-2xl text-left w-full",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        "hover:border-garden-gold/25 transition-colors duration-200",
        "p-5 cursor-pointer",
        "focus:outline-none focus:ring-2 focus:ring-garden-gold/40",
        className
      )}
    >
      <div className={cn("absolute -top-6 -right-6 w-20 h-20 rounded-full blur-3xl pointer-events-none", glowClass)} />

      <div className="relative z-10 flex flex-col h-full gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            {isDiagram ? (
              <GitBranch className="h-4 w-4 text-garden-violet shrink-0" />
            ) : (
              <FileText className="h-4 w-4 text-garden-gold/60 shrink-0" />
            )}
            <span
              className={cn(
                "font-sans text-xs border rounded-full px-2 py-0.5 uppercase tracking-wider",
                accentClass
              )}
            >
              {note.domain ?? "general"}
            </span>
          </div>

          <span className="flex items-center gap-1 font-mono text-xs text-garden-text-dim shrink-0">
            <Calendar className="h-3 w-3" />
            {formatDate(note.updatedAt)}
          </span>
        </div>

        <div>
          <h3 className="font-serif text-base font-semibold text-garden-text leading-snug line-clamp-2">
            {note.title}
          </h3>

          {note.content && (
            <p className="font-sans text-sm text-garden-text-muted mt-1.5 line-clamp-2 leading-relaxed">
              {note.content}
            </p>
          )}
        </div>

        {note.pathTitle && (
          <p className="font-sans text-xs text-garden-text-dim truncate mt-auto">
            {note.pathTitle}
          </p>
        )}
      </div>
    </motion.button>
  );
}
