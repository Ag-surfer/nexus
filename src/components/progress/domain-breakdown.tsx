"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const domainConfig: Record<string, { label: string; color: string; bar: string }> = {
  cs: { label: "Computer Science", color: "text-garden-gold", bar: "bg-garden-gold" },
  infrastructure: { label: "Infrastructure", color: "text-garden-cyan", bar: "bg-garden-cyan" },
  security: { label: "Security", color: "text-garden-rose", bar: "bg-garden-rose" },
  "ai-ml": { label: "AI / ML", color: "text-garden-violet", bar: "bg-garden-violet" },
};

interface DomainData {
  domain: string;
  completed: number;
  total: number;
  paths: number;
}

interface DomainBreakdownProps {
  domains: DomainData[];
}

export function DomainBreakdown({ domains }: DomainBreakdownProps) {
  if (domains.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={cn(
        "rounded-2xl p-5",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <h3 className="font-serif text-base font-semibold text-garden-text mb-4">
        Domain Progress
      </h3>

      <div className="space-y-4">
        {domains.map((d, i) => {
          const config = domainConfig[d.domain] ?? domainConfig.cs;
          const pct = d.total > 0 ? (d.completed / d.total) * 100 : 0;

          return (
            <motion.div
              key={d.domain}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={cn("font-sans text-sm font-medium", config.color)}>
                  {config.label}
                </span>
                <span className="font-mono text-xs text-garden-text-muted">
                  {d.completed}/{d.total} lessons · {d.paths} path{d.paths !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-garden-bg-deep overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.1 }}
                  className={cn("h-full rounded-full", config.bar)}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
