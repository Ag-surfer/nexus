"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface DiagramElement {
  id: string;
  type: "box" | "arrow" | "text" | "group" | "icon";
  label: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
  connectedTo?: string[];
}

export interface DiagramData {
  title: string;
  diagramType: "flowchart" | "architecture" | "sequence" | "concept_map" | "memory_layout" | "tree";
  elements: DiagramElement[];
  description: string;
}

interface DiagramRendererProps {
  diagram: DiagramData;
  className?: string;
}

const PADDING = 40;
const DEFAULT_W = 120;
const DEFAULT_H = 44;

// Map color name/token to a stroke color for element borders
function resolveColor(color: string | undefined): string {
  const map: Record<string, string> = {
    gold: "var(--color-garden-gold)",
    green: "var(--color-garden-green)",
    cyan: "var(--color-garden-cyan)",
    rose: "var(--color-garden-rose)",
    violet: "var(--color-garden-violet)",
    amber: "var(--color-garden-gold)",
  };
  if (!color) return "var(--color-garden-border)";
  return map[color] ?? color;
}

function resolveColorSoft(color: string | undefined): string {
  const map: Record<string, string> = {
    gold: "var(--color-garden-gold-soft)",
    green: "var(--color-garden-green-soft)",
    cyan: "rgba(91,184,196,0.10)",
    rose: "rgba(196,91,122,0.10)",
    violet: "rgba(155,114,207,0.10)",
  };
  if (!color) return "rgba(26,46,34,0.6)";
  return map[color] ?? "rgba(26,46,34,0.6)";
}

export function DiagramRenderer({ diagram, className }: DiagramRendererProps) {
  const elementMap = useMemo(() => {
    const m: Record<string, DiagramElement> = {};
    for (const el of diagram.elements) m[el.id] = el;
    return m;
  }, [diagram.elements]);

  const { viewBox, width, height } = useMemo(() => {
    if (!diagram.elements.length) return { viewBox: "0 0 400 200", width: 400, height: 200 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const el of diagram.elements) {
      const w = el.width ?? DEFAULT_W;
      const h = el.height ?? DEFAULT_H;
      minX = Math.min(minX, el.x);
      minY = Math.min(minY, el.y);
      maxX = Math.max(maxX, el.x + w);
      maxY = Math.max(maxY, el.y + h);
    }
    const vw = maxX - minX + PADDING * 2;
    const vh = maxY - minY + PADDING * 2;
    return {
      viewBox: `${minX - PADDING} ${minY - PADDING} ${vw} ${vh}`,
      width: vw,
      height: vh,
    };
  }, [diagram.elements]);

  // Build arrows from connectedTo
  const arrows = useMemo(() => {
    const result: { id: string; x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const el of diagram.elements) {
      if (!el.connectedTo?.length) continue;
      const srcW = el.width ?? DEFAULT_W;
      const srcH = el.height ?? DEFAULT_H;
      for (const targetId of el.connectedTo) {
        const target = elementMap[targetId];
        if (!target) continue;
        const tgtW = target.width ?? DEFAULT_W;
        const tgtH = target.height ?? DEFAULT_H;
        result.push({
          id: `${el.id}->${targetId}`,
          x1: el.x + srcW / 2,
          y1: el.y + srcH / 2,
          x2: target.x + tgtW / 2,
          y2: target.y + tgtH / 2,
        });
      }
    }
    return result;
  }, [diagram.elements, elementMap]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn("flex flex-col gap-3", className)}
    >
      <h3 className="font-serif text-base font-semibold text-garden-text">{diagram.title}</h3>

      <div className="overflow-x-auto rounded-xl border border-garden-border-subtle bg-garden-bg-deep/60">
        <svg
          viewBox={viewBox}
          width={width}
          height={height}
          className="min-w-full"
          aria-label={diagram.title}
          role="img"
        >
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--color-garden-border)" />
            </marker>
          </defs>

          {/* Arrows first so they render beneath boxes */}
          {arrows.map((a, i) => (
            <motion.line
              key={a.id}
              x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2}
              stroke="var(--color-garden-border)"
              strokeWidth={1.5}
              markerEnd="url(#arrowhead)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
            />
          ))}

          {/* Elements */}
          {diagram.elements.map((el, i) => {
            const delay = 0.05 + i * 0.07;
            const w = el.width ?? DEFAULT_W;
            const h = el.height ?? DEFAULT_H;
            const stroke = resolveColor(el.color);
            const fill = resolveColorSoft(el.color);

            if (el.type === "group") {
              return (
                <motion.g key={el.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>
                  <rect
                    x={el.x} y={el.y} width={w} height={h}
                    rx={8} fill="none"
                    stroke={stroke} strokeWidth={1.5} strokeDasharray="6 3" opacity={0.5}
                  />
                  <text
                    x={el.x + 8} y={el.y + 14}
                    fill={stroke} fontSize={10}
                    fontFamily="var(--font-mono)"
                    textAnchor="start" opacity={0.7}
                  >
                    {el.label}
                  </text>
                </motion.g>
              );
            }

            if (el.type === "text") {
              return (
                <motion.text
                  key={el.id}
                  x={el.x} y={el.y}
                  fill="var(--color-garden-text-muted)"
                  fontSize={11}
                  fontFamily="var(--font-sans)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay }}
                >
                  {el.label}
                </motion.text>
              );
            }

            // box and icon both render as rounded rect + label
            return (
              <motion.g
                key={el.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay, duration: 0.35 }}
                whileHover={{ scale: 1.04 }}
                style={{ transformOrigin: `${el.x + w / 2}px ${el.y + h / 2}px` }}
              >
                <rect
                  x={el.x} y={el.y} width={w} height={h}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={1.5}
                />
                <text
                  x={el.x + w / 2} y={el.y + h / 2 + 4}
                  fill="var(--color-garden-text)"
                  fontSize={11}
                  fontFamily="var(--font-sans)"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {el.label}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {diagram.description && (
        <p className="font-sans text-xs text-garden-text-muted leading-relaxed">{diagram.description}</p>
      )}
    </motion.div>
  );
}
