"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Lock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SkillNode, DomainColumn } from "./types";
import { SkillDetail } from "./skill-detail";
import { DomainLegend } from "./domain-legend";

const DOMAIN_CONFIG: Record<string, { label: string; color: string; emoji: string }> = {
  cs: { label: "Computer Science", color: "garden-gold", emoji: "🌻" },
  infrastructure: { label: "Infrastructure", color: "garden-cyan", emoji: "🌲" },
  security: { label: "Security", color: "garden-rose", emoji: "🌹" },
  "ai-ml": { label: "AI / ML", color: "garden-violet", emoji: "🌸" },
};

interface SkillNodeProps {
  node: SkillNode;
  color: string;
  index: number;
  isSelected: boolean;
  onClick: (node: SkillNode) => void;
}

function SkillNodeCard({ node, color, index, isSelected, onClick }: SkillNodeProps) {
  const isCompleted = node.status === "completed";
  const isInProgress = node.status === "in_progress";
  const isLocked = node.status === "locked";

  const fillOpacity = isCompleted ? 0.8 : isInProgress ? 0.3 : 0.06;
  const borderStyle = isLocked ? "dashed" : "solid";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, type: "spring", stiffness: 280, damping: 22 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onClick(node)}
      aria-label={node.label}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-2xl",
        "w-[52px] h-[52px] shrink-0 cursor-pointer",
        "focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-garden-bg",
        isSelected && "ring-2 ring-offset-1 ring-offset-garden-bg",
      )}
      style={{
        backgroundColor: `color-mix(in srgb, var(--color-${color}) ${Math.round(fillOpacity * 100)}%, transparent)`,
        borderWidth: "1.5px",
        borderStyle,
        borderColor: isLocked
          ? "var(--color-garden-border)"
          : `var(--color-${color})`,
        ["--tw-ring-color" as string]: `var(--color-${color})`,
      }}
    >
      {/* In-progress pulse ring */}
      {isInProgress && (
        <motion.span
          className="absolute inset-0 rounded-2xl"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          style={{ borderWidth: "1.5px", borderStyle: "solid", borderColor: `var(--color-${color})` }}
        />
      )}

      {/* Icon */}
      <span className="relative z-10">
        {isCompleted ? (
          <CheckCircle2
            className="h-5 w-5"
            style={{ color: `var(--color-${color})` }}
          />
        ) : isInProgress ? (
          <Clock
            className="h-4 w-4"
            style={{ color: `var(--color-${color})` }}
          />
        ) : isLocked ? (
          <Lock className="h-4 w-4 text-garden-text-faint" />
        ) : (
          <Zap
            className="h-4 w-4"
            style={{ color: `var(--color-${color})` }}
          />
        )}
      </span>

      {/* Mastery dot */}
      {node.mastery > 0 && (
        <span
          className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border border-garden-bg"
          style={{
            backgroundColor: `var(--color-${color})`,
            opacity: node.mastery / 100,
          }}
        />
      )}
    </motion.button>
  );
}

interface ConnectionLineProps {
  fromCompleted: boolean;
  color: string;
  isVertical: boolean;
}

function ConnectionLine({ fromCompleted, color, isVertical }: ConnectionLineProps) {
  if (isVertical) {
    return (
      <div className="flex justify-center w-[52px]">
        <svg width="2" height="24" viewBox="0 0 2 24">
          <line
            x1="1" y1="0" x2="1" y2="24"
            stroke={`var(--color-${color})`}
            strokeWidth="2"
            strokeDasharray={fromCompleted ? "none" : "4 3"}
            opacity={fromCompleted ? 0.7 : 0.3}
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex items-center h-[52px]">
      <svg width="20" height="2" viewBox="0 0 20 2">
        <line
          x1="0" y1="1" x2="20" y2="1"
          stroke={`var(--color-${color})`}
          strokeWidth="2"
          strokeDasharray={fromCompleted ? "none" : "4 3"}
          opacity={fromCompleted ? 0.7 : 0.3}
        />
      </svg>
    </div>
  );
}

interface SkillMapProps {
  columns: DomainColumn[];
  standaloneSkills: SkillNode[];
  className?: string;
}

export function SkillMap({ columns, standaloneSkills, className }: SkillMapProps) {
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const handleNodeClick = useCallback((node: SkillNode) => {
    setSelectedNode((prev) => (prev?.id === node.id ? null : node));
  }, []);

  const allNodes = columns.flatMap((c) => c.paths.flatMap((p) => p.nodes));
  const totalSkills = allNodes.length + standaloneSkills.length;
  const masteredCount = [...allNodes, ...standaloneSkills].filter((n) => n.status === "completed").length;
  const inProgressCount = [...allNodes, ...standaloneSkills].filter((n) => n.status === "in_progress").length;

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap gap-6 px-1"
      >
        {[
          { label: "Total Skills", value: totalSkills, color: "text-garden-text" },
          { label: "Mastered", value: masteredCount, color: "text-garden-green" },
          { label: "In Progress", value: inProgressCount, color: "text-garden-gold" },
          { label: "Locked", value: totalSkills - masteredCount - inProgressCount, color: "text-garden-text-muted" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex flex-col"
          >
            <span className={cn("font-mono text-2xl font-bold", stat.color)}>{stat.value}</span>
            <span className="font-sans text-xs text-garden-text-muted uppercase tracking-wider mt-0.5">{stat.label}</span>
          </motion.div>
        ))}
      </motion.div>

      <DomainLegend
        columns={columns}
        totalSkills={totalSkills}
        masteredCount={masteredCount}
        inProgressCount={inProgressCount}
      />

      {/* Main map + detail panel */}
      <div className="flex gap-5 items-start">
        {/* Scrollable map */}
        <div
          ref={mapRef}
          className={cn(
            "flex-1 min-w-0 overflow-x-auto rounded-2xl p-6",
            "bg-garden-surface/75 backdrop-blur-md",
            "border border-garden-border-subtle",
          )}
        >
          {columns.length === 0 ? (
            <EmptyState />
          ) : (
            <div
              className="flex gap-10"
              style={{ minWidth: `${columns.length * 220}px` }}
            >
              {columns.map((col, colIdx) => {
                const config = DOMAIN_CONFIG[col.domain] ?? { label: col.domain, color: "garden-gold", emoji: "🌿" };
                return (
                  <motion.div
                    key={col.domain}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: colIdx * 0.1, duration: 0.45 }}
                    className="flex flex-col gap-6 min-w-[180px]"
                  >
                    {/* Domain header */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{config.emoji}</span>
                        <span
                          className="font-serif text-base font-semibold"
                          style={{ color: `var(--color-${config.color})` }}
                        >
                          {config.label}
                        </span>
                      </div>
                      <div
                        className="h-px w-full"
                        style={{
                          background: `linear-gradient(90deg, var(--color-${config.color}), transparent)`,
                          opacity: 0.35,
                        }}
                      />
                    </div>

                    {/* Paths */}
                    <div className="flex flex-col gap-8">
                      {col.paths.map((pathGroup) => (
                        <div key={pathGroup.pathId} className="flex flex-col gap-1">
                          {/* Path label */}
                          <p
                            className="font-sans text-[10px] uppercase tracking-wider mb-2 truncate"
                            style={{ color: `var(--color-${config.color})`, opacity: 0.7 }}
                          >
                            {pathGroup.pathLabel}
                          </p>

                          {/* Lesson chain — vertical */}
                          <div className="flex flex-col items-start">
                            {pathGroup.nodes.map((node, nodeIdx) => (
                              <div key={node.id} className="flex flex-col items-start">
                                <SkillNodeCard
                                  node={node}
                                  color={config.color}
                                  index={colIdx * 10 + nodeIdx}
                                  isSelected={selectedNode?.id === node.id}
                                  onClick={handleNodeClick}
                                />
                                {nodeIdx < pathGroup.nodes.length - 1 && (
                                  <ConnectionLine
                                    fromCompleted={node.status === "completed"}
                                    color={config.color}
                                    isVertical
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}

              {/* Standalone skills column */}
              {standaloneSkills.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: columns.length * 0.1, duration: 0.45 }}
                  className="flex flex-col gap-6 min-w-[180px]"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🌿</span>
                      <span className="font-serif text-base font-semibold text-garden-green">
                        Standalone Skills
                      </span>
                    </div>
                    <div className="h-px w-full bg-gradient-to-r from-garden-green to-transparent opacity-35" />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {standaloneSkills.map((node, i) => (
                      <SkillNodeCard
                        key={node.id}
                        node={node}
                        color="garden-green"
                        index={columns.length * 10 + i}
                        isSelected={selectedNode?.id === node.id}
                        onClick={handleNodeClick}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Detail panel — SkillDetail manages its own AnimatePresence internally */}
        <SkillDetail
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
        />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
        className="mb-5 text-garden-gold/30"
      >
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 4" />
          <path d="M32 18 C32 18 26 24 26 30 C26 33.3 28.7 36 32 36 C35.3 36 38 33.3 38 30 C38 24 32 18 32 18Z" fill="currentColor" opacity="0.5" />
          <line x1="32" y1="36" x2="32" y2="46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </motion.div>
      <h3 className="font-serif text-lg text-garden-text mb-2">Your skill garden is quiet</h3>
      <p className="text-sm text-garden-text-muted max-w-xs">
        Start a learning path to see your skills mapped here. Every lesson plants a new node.
      </p>
    </div>
  );
}
