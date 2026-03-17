"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiagramElement {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
  connectedTo?: string[];
}

interface DiagramData {
  title: string;
  diagramType: string;
  elements: DiagramElement[];
  description: string;
}

interface VisualizeButtonProps {
  concept: string;
  pathId?: string;
  lessonId?: string;
}

export function VisualizeButton({ concept, pathId, lessonId }: VisualizeButtonProps) {
  const [loading, setLoading] = useState(false);
  const [diagram, setDiagram] = useState<DiagramData | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleVisualize() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "visualize",
          payload: { concept, pathId, lessonId },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate diagram");
      setDiagram(data.data as DiagramData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={handleVisualize}
        disabled={loading}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5",
          "bg-garden-violet/10 border border-garden-violet/20",
          "text-xs text-garden-violet font-medium",
          "hover:bg-garden-violet/20 transition-colors",
          "disabled:opacity-50",
        )}
      >
        {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Eye className="h-3 w-3" />}
        Visualize
      </button>

      <AnimatePresence>
        {diagram && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 rounded-xl bg-garden-bg-deep border border-garden-violet/20 overflow-hidden"
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-garden-border-subtle">
              <div className="flex items-center gap-2">
                <Eye className="h-3 w-3 text-garden-violet" />
                <span className="font-mono text-xs text-garden-violet">{diagram.title}</span>
                <span className="font-mono text-[10px] text-garden-text-faint px-1.5 py-0.5 bg-garden-surface rounded">
                  {diagram.diagramType}
                </span>
              </div>
              <button onClick={() => setDiagram(null)} className="p-1 hover:bg-garden-surface-hover rounded">
                <X className="h-3 w-3 text-garden-text-faint" />
              </button>
            </div>

            {/* Inline SVG diagram render */}
            <div className="p-4">
              <InlineDiagram elements={diagram.elements} />
              <p className="mt-3 text-xs text-garden-text-muted leading-relaxed">{diagram.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="mt-1 text-xs text-garden-rose">{error}</p>}
    </>
  );
}

function InlineDiagram({ elements }: { elements: DiagramElement[] }) {
  const boxes = elements.filter((e) => e.type === "box" || e.type === "group");
  const arrows = elements.filter((e) => e.type === "arrow");
  const texts = elements.filter((e) => e.type === "text");

  const allX = elements.map((e) => e.x + (e.width ?? 120));
  const allY = elements.map((e) => e.y + (e.height ?? 60));
  const maxX = Math.max(...allX, 300) + 40;
  const maxY = Math.max(...allY, 200) + 40;

  const elementMap = new Map(elements.map((e) => [e.id, e]));

  return (
    <svg viewBox={`0 0 ${maxX} ${maxY}`} className="w-full" style={{ maxHeight: 250 }}>
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6Z" fill="var(--color-garden-text-muted)" />
        </marker>
      </defs>

      {/* Arrows */}
      {arrows.map((arrow) => {
        if (!arrow.connectedTo || arrow.connectedTo.length < 2) return null;
        const from = elementMap.get(arrow.connectedTo[0]);
        const to = elementMap.get(arrow.connectedTo[1]);
        if (!from || !to) return null;

        const fx = from.x + (from.width ?? 120) / 2;
        const fy = from.y + (from.height ?? 60);
        const tx = to.x + (to.width ?? 120) / 2;
        const ty = to.y;

        return (
          <motion.line
            key={arrow.id}
            x1={fx} y1={fy} x2={tx} y2={ty}
            stroke="var(--color-garden-text-faint)"
            strokeWidth="1.5"
            markerEnd="url(#arrowhead)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.6 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          />
        );
      })}

      {/* Boxes */}
      {boxes.map((box, i) => (
        <motion.g
          key={box.id}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
        >
          <rect
            x={box.x} y={box.y}
            width={box.width ?? 120} height={box.height ?? 60}
            rx="8"
            fill={box.color ? `${box.color}20` : "var(--color-garden-surface)"}
            stroke={box.color ?? "var(--color-garden-border)"}
            strokeWidth="1.5"
            strokeDasharray={box.type === "group" ? "4 4" : undefined}
          />
          <text
            x={box.x + (box.width ?? 120) / 2}
            y={box.y + (box.height ?? 60) / 2 + 4}
            textAnchor="middle"
            fill="var(--color-garden-text)"
            fontSize="11"
            fontFamily="var(--font-sans)"
          >
            {box.label}
          </text>
        </motion.g>
      ))}

      {/* Text labels */}
      {texts.map((t, i) => (
        <motion.text
          key={t.id}
          x={t.x} y={t.y}
          fill="var(--color-garden-text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 + i * 0.1 }}
        >
          {t.label}
        </motion.text>
      ))}
    </svg>
  );
}
