"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GraphNode {
  id: string;
  slug: string;
  title: string;
  domain: string;
}

interface GraphEdge {
  from: string;
  to: string;
}

interface KnowledgeGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  className?: string;
  style?: React.CSSProperties;
}

const DOMAIN_COLOR: Record<string, string> = {
  cs: "#f59e0b",
  infrastructure: "#00d4ff",
  security: "#f87171",
  "ai-ml": "#a855f7",
};

function computeLayout(nodes: GraphNode[], edges: GraphEdge[], w: number, h: number) {
  // Start with random or radial positions
  const pos: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.35;

  nodes.forEach((n, i) => {
    if (nodes.length < 3) {
      // Radial layout
      const angle = (i / nodes.length) * 2 * Math.PI;
      pos[n.id] = { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), vx: 0, vy: 0 };
    } else {
      // Start near center with jitter
      const angle = (i / nodes.length) * 2 * Math.PI;
      const rr = r * (0.5 + Math.random() * 0.5);
      pos[n.id] = { x: cx + rr * Math.cos(angle), y: cy + rr * Math.sin(angle), vx: 0, vy: 0 };
    }
  });

  // Simple force simulation (30 iterations)
  for (let iter = 0; iter < 30; iter++) {
    const alpha = 1 - iter / 30;

    // Repulsion between nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = pos[nodes[i].id]!;
        const b = pos[nodes[j].id]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (80 * 80) / dist * alpha;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx -= fx * 0.05;
        a.vy -= fy * 0.05;
        b.vx += fx * 0.05;
        b.vy += fy * 0.05;
      }
    }

    // Attraction along edges
    for (const edge of edges) {
      const a = pos[edge.from];
      const b = pos[edge.to];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (dist - 100) * 0.08 * alpha;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }

    // Centering + apply velocity
    for (const n of nodes) {
      const p = pos[n.id]!;
      p.vx += (cx - p.x) * 0.01 * alpha;
      p.vy += (cy - p.y) * 0.01 * alpha;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.7;
      p.vy *= 0.7;
      // Clamp to bounds
      p.x = Math.max(30, Math.min(w - 30, p.x));
      p.y = Math.max(20, Math.min(h - 20, p.y));
    }
  }
  return pos;
}

export function KnowledgeGraph({ nodes, edges, className, style }: KnowledgeGraphProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 600, h: 400 });
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const e = entries[0];
      if (e) setDims({ w: e.contentRect.width, h: e.contentRect.height });
    });
    observer.observe(el);
    setDims({ w: el.clientWidth, h: el.clientHeight });
    return () => observer.disconnect();
  }, []);

  const layout = computeLayout(nodes, edges, dims.w, dims.h);

  const handleNodeClick = useCallback((slug: string) => {
    router.push(`/grokpedia/${slug}`);
  }, [router]);

  if (!nodes.length) {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <p className="font-sans text-sm" style={{ color: "#4a5a7a" }}>
          No articles yet — generate some to build the constellation.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={cn("relative w-full", className)}
      style={{ minHeight: 380, ...style }}
    >
      {/* Subtle grid */}
      <svg
        width={dims.w}
        height={dims.h}
        className="absolute inset-0 pointer-events-none"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(100,140,255,0.05)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      <svg width={dims.w} height={dims.h} className="absolute inset-0">
        {/* Edges as dotted cyan lines */}
        {edges.map((edge, i) => {
          const a = layout[edge.from];
          const b = layout[edge.to];
          if (!a || !b) return null;
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(0,212,255,0.18)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const p = layout[node.id];
          if (!p) return null;
          const color = DOMAIN_COLOR[node.domain] ?? "#7b8fb8";
          const isHovered = hovered === node.id;
          const r = isHovered ? 10 : 7;

          return (
            <g
              key={node.id}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handleNodeClick(node.slug)}
            >
              {/* Glow ring */}
              {isHovered && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={r + 6}
                  fill={color}
                  opacity={0.12}
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={r}
                fill={color}
                opacity={isHovered ? 1 : 0.75}
                style={{ filter: `drop-shadow(0 0 ${isHovered ? 8 : 4}px ${color})` }}
              />
              {/* Highlight dot */}
              <circle cx={p.x - r * 0.3} cy={p.y - r * 0.3} r={r * 0.25} fill="white" opacity={0.35} />
              {/* Label */}
              <text
                x={p.x}
                y={p.y + r + 12}
                textAnchor="middle"
                fontSize={isHovered ? 11 : 10}
                fill={isHovered ? color : "rgba(200,214,240,0.6)"}
                fontFamily="var(--font-sans)"
              >
                {node.title.length > 18 ? node.title.slice(0, 17) + "…" : node.title}
              </text>
            </g>
          );
        })}
      </svg>
    </motion.div>
  );
}
