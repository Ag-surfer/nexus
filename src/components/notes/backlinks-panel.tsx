"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BacklinkNote {
  id: string;
  title: string;
  domain: string | null;
}

interface BacklinksPanelProps {
  backlinks: BacklinkNote[];
  onSelect: (noteId: string) => void;
  className?: string;
}

export function BacklinksPanel({ backlinks, onSelect, className }: BacklinksPanelProps) {
  if (backlinks.length === 0) return null;

  return (
    <div className={cn("border-t border-garden-border-subtle", className)}>
      <div className="flex items-center gap-1.5 px-4 py-2">
        <Link2 className="h-3 w-3 text-garden-violet" />
        <span className="font-mono text-[10px] text-garden-text-muted uppercase tracking-wider">
          {backlinks.length} backlink{backlinks.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="px-4 pb-3 space-y-1">
        {backlinks.map((bl, i) => (
          <motion.button
            key={bl.id}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            type="button"
            onClick={() => onSelect(bl.id)}
            className="flex items-center gap-2 w-full rounded-lg px-2 py-1.5 text-left text-xs text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors group"
          >
            <ArrowUpRight className="h-3 w-3 text-garden-violet/60 shrink-0" />
            <span className="truncate">{bl.title}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
