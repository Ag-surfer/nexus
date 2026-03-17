"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ArticleCardProps {
  slug: string;
  title: string;
  domain: string;
  confidence: number;
  sourceCount: number;
  updatedAt: string;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

const DOMAIN_BADGE: Record<string, string> = {
  cs: "text-[#f59e0b] bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.25)]",
  infrastructure: "text-[#00d4ff] bg-[rgba(0,212,255,0.1)] border-[rgba(0,212,255,0.2)]",
  security: "text-[#f87171] bg-[rgba(248,113,113,0.1)] border-[rgba(248,113,113,0.2)]",
  "ai-ml": "text-[#a855f7] bg-[rgba(168,85,247,0.1)] border-[rgba(168,85,247,0.2)]",
};

const DOMAIN_LABEL: Record<string, string> = {
  cs: "CS",
  infrastructure: "Infra",
  security: "Sec",
  "ai-ml": "AI/ML",
};

function ConfidenceRing({ value }: { value: number }) {
  const r = 6;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
      <circle cx="8" cy="8" r={r} stroke="rgba(100,140,255,0.15)" strokeWidth="2.5" fill="none" />
      <circle
        cx="8"
        cy="8"
        r={r}
        stroke="var(--space-accent, #00d4ff)"
        strokeWidth="2.5"
        fill="none"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 8 8)"
      />
    </svg>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ArticleCard({
  title,
  domain,
  confidence,
  sourceCount,
  updatedAt,
  isActive = false,
  onClick,
  className,
}: ArticleCardProps) {
  const badgeCls = DOMAIN_BADGE[domain] ?? DOMAIN_BADGE.cs;
  const label = DOMAIN_LABEL[domain] ?? domain.toUpperCase();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "w-full text-left px-3 py-2.5 rounded-xl transition-colors",
        "border-l-2",
        isActive
          ? "bg-[rgba(0,212,255,0.06)] border-[var(--space-accent,#00d4ff)]"
          : "border-transparent hover:bg-[rgba(100,140,255,0.06)]",
        className,
      )}
    >
      {/* Title */}
      <p
        className={cn(
          "font-sans text-sm font-medium leading-snug mb-1.5 truncate",
          isActive ? "text-[var(--space-accent,#00d4ff)]" : "text-[var(--space-text,#c8d6f0)]",
        )}
      >
        {title}
      </p>

      {/* Meta row */}
      <div className="flex items-center gap-2">
        <span className={cn("font-mono text-[9px] uppercase px-1.5 py-0.5 rounded border", badgeCls)}>
          {label}
        </span>
        <ConfidenceRing value={confidence} />
        <span className="font-mono text-[10px] text-[var(--space-text-faint,#4a5a7a)]">
          {confidence}%
        </span>
        <span className="ml-auto font-sans text-[10px] text-[var(--space-text-faint,#4a5a7a)]">
          {sourceCount} src · {formatDate(updatedAt)}
        </span>
      </div>
    </motion.button>
  );
}
