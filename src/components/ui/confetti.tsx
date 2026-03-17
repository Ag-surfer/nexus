"use client";

import { useEffect, useState, useCallback } from "react";

// ── Particle colours drawn from the garden palette ──────────────────────────
const PARTICLE_COLORS = [
  "#D4A843", // garden-gold
  "#4ADE80", // garden-green (bright)
  "#22D3EE", // garden-cyan
  "#FB7185", // garden-rose
  "#A78BFA", // garden-violet
  "#FBBF24", // garden-amber
  "#4A9D6E", // garden-green-dim
];

interface Particle {
  id: number;
  left: number;         // vw %
  size: number;         // px
  color: string;
  duration: number;     // s
  delay: number;        // s
  isCircle: boolean;
  sway: number;         // px horizontal drift (used via inline style)
}

function generateParticles(count = 30): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: Math.random() * 6 + 4,             // 4–10 px
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    duration: Math.random() * 2 + 2,         // 2–4 s
    delay: Math.random(),                    // 0–1 s
    isCircle: Math.random() > 0.45,
    sway: (Math.random() - 0.5) * 120,      // -60 to +60 px
  }));
}

// ── Internal renderer ────────────────────────────────────────────────────────
function ConfettiBurst({ onDone }: { onDone: () => void }) {
  const [particles] = useState(() => generateParticles(30));

  useEffect(() => {
    // Remove after the slowest particle finishes (max duration 4s + max delay 1s)
    const t = setTimeout(onDone, 5200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            top: 0,
            left: `${p.left}vw`,
            width: p.size,
            height: p.isCircle ? p.size : p.size * 2.4,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? "50%" : "2px",
            opacity: 0,
            animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
            // CSS custom property for sway — animation moves Y, we offset X here
            transform: `translateX(${p.sway}px)`,
          }}
        />
      ))}
    </div>
  );
}

// ── Container: listens for the global event ──────────────────────────────────
export function ConfettiContainer() {
  const [bursts, setBursts] = useState<number[]>([]);

  useEffect(() => {
    const handler = () => {
      setBursts((prev) => [...prev, Date.now()]);
    };
    document.addEventListener("nexus:confetti", handler);
    return () => document.removeEventListener("nexus:confetti", handler);
  }, []);

  const removeBurst = useCallback((id: number) => {
    setBursts((prev) => prev.filter((b) => b !== id));
  }, []);

  return (
    <>
      {bursts.map((id) => (
        <ConfettiBurst key={id} onDone={() => removeBurst(id)} />
      ))}
    </>
  );
}

// ── Imperative helper ────────────────────────────────────────────────────────
export function triggerConfetti() {
  if (typeof document !== "undefined") {
    document.dispatchEvent(new CustomEvent("nexus:confetti"));
  }
}
