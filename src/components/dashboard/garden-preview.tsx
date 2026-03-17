"use client";

import { useState, useEffect, type RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PlantIllustration } from "@/components/ui/illustrations";
import { onXPGain } from "@/lib/events";

interface GardenPlant {
  pathId: string;
  pathTitle: string;
  domain: string;
  emoji: string;
  growthStage: number;
  stageLabel: string;
  vibrancy: number;
  position: { x: number; y: number };
}

interface GardenPreviewProps {
  plants: GardenPlant[];
  sky: { brightness: number; label: string };
  totalGrowth: number;
  plantCount: number;
  className?: string;
}

// ─── Domain badge config ────────────────────────────────────────────────────

const domainBadge: Record<string, { label: string; color: string; bg: string }> = {
  cs: { label: "CS", color: "text-garden-gold", bg: "bg-garden-gold-soft" },
  infrastructure: { label: "Infra", color: "text-garden-cyan", bg: "bg-garden-cyan/10" },
  security: { label: "Security", color: "text-garden-rose", bg: "bg-garden-rose/10" },
  "ai-ml": { label: "AI/ML", color: "text-garden-violet", bg: "bg-garden-violet/10" },
};

// ─── Time-of-day sky gradient ───────────────────────────────────────────────

function skyGradient(brightness: number): string {
  const hour = new Date().getHours();

  // Night: 21–4
  if (hour >= 21 || hour < 5) {
    if (brightness <= 30) return "from-[#060c08] via-[#09140d] to-[#0e1c14]";
    return "from-[#080f0b] via-[#0d1a12] to-[#131f18]";
  }

  // Dawn: 5–7
  if (hour < 8) {
    return "from-[#1a1008] via-[#2a1e14] to-[#1e3020]";
  }

  // Day: 8–16
  if (hour < 17) {
    if (brightness <= 40) return "from-[#0c1e18] via-[#162d22] to-[#1e3a2c]";
    if (brightness <= 70) return "from-[#122a20] via-[#1e3a2c] to-[#284834]";
    return "from-[#183222] via-[#244030] to-[#305040]";
  }

  // Dusk: 17–20
  return "from-[#1c1214] via-[#241a18] to-[#1a2e20]";
}

// Sky overlay: returns an inline gradient string for time-of-day atmosphere
function skyOverlayGradient(): string | null {
  const hour = new Date().getHours();
  // Dawn: warm amber-orange bloom at horizon
  if (hour >= 5 && hour < 8)
    return "linear-gradient(to bottom, rgba(120,60,10,0.18), rgba(90,40,8,0.08), transparent)";
  // Dusk: deep violet-rose at horizon
  if (hour >= 17 && hour < 21)
    return "linear-gradient(to bottom, rgba(80,30,50,0.20), rgba(60,20,25,0.10), transparent)";
  return null;
}

// ─── Firefly particles (deterministic positions) ────────────────────────────

const FIREFLY_CONFIGS = [
  { left: "12%", top: "18%", delay: "0s", duration: "7s", anim: "firefly" },
  { left: "55%", top: "30%", delay: "1.2s", duration: "9s", anim: "firefly-b" },
  { left: "78%", top: "15%", delay: "2.5s", duration: "11s", anim: "firefly" },
  { left: "34%", top: "45%", delay: "0.7s", duration: "8s", anim: "firefly-c" },
  { left: "88%", top: "40%", delay: "3.1s", duration: "12s", anim: "firefly-b" },
  { left: "22%", top: "60%", delay: "1.8s", duration: "6.5s", anim: "firefly-c" },
  { left: "65%", top: "55%", delay: "4.0s", duration: "10s", anim: "firefly" },
];

// ─── Plant detail popover ───────────────────────────────────────────────────

interface PlantDetailProps {
  plant: GardenPlant;
  onClose: () => void;
  anchorRef: RefObject<HTMLDivElement | null>;
}

function PlantDetail({ plant, onClose, anchorRef }: PlantDetailProps) {
  const badge = domainBadge[plant.domain] ?? domainBadge.cs;

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose, anchorRef]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.95 }}
      transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "absolute z-30 bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2",
        "w-52 rounded-xl p-3",
        "bg-garden-surface/95 backdrop-blur-md",
        "border border-garden-border",
        "shadow-[0_8px_32px_rgba(0,0,0,0.35)]",
      )}
    >
      {/* Arrow */}
      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-garden-surface/95 border-r border-b border-garden-border rotate-45" />

      {/* Plant name */}
      <p className="font-serif text-sm font-semibold text-garden-text leading-tight mb-1.5">
        {plant.pathTitle}
      </p>

      {/* Domain badge + stage label */}
      <div className="flex items-center gap-1.5 mb-2.5">
        <span className={cn("rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider", badge.bg, badge.color)}>
          {badge.label}
        </span>
        <span className="font-sans text-[10px] text-garden-text-muted">{plant.stageLabel}</span>
      </div>

      {/* Growth progress bar */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1">
          <span className="font-sans text-[10px] text-garden-text-muted uppercase tracking-wider">Growth</span>
          <span className="font-mono text-[10px] text-garden-green font-semibold">{plant.growthStage}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${plant.growthStage}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full bg-garden-green"
          />
        </div>
      </div>

      {/* CTA */}
      <Link
        href={`/learn/${plant.pathId}`}
        onClick={onClose}
        className={cn(
          "flex items-center justify-between w-full rounded-lg px-2.5 py-1.5",
          "bg-garden-gold-soft border border-garden-gold/20",
          "font-sans text-xs text-garden-gold font-medium",
          "hover:bg-garden-gold/15 hover:border-garden-gold/35 transition-colors duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-gold/40",
        )}
      >
        Continue Learning
        <ArrowRight className="h-3 w-3" />
      </Link>
    </motion.div>
  );
}

// ─── XP watering droplets ──────────────────────────────────────────────────

const DROP_POSITIONS = [
  { left: "25%", delay: 0, duration: 0.7 },
  { left: "40%", delay: 0.1, duration: 0.65 },
  { left: "55%", delay: 0.05, duration: 0.75 },
  { left: "70%", delay: 0.15, duration: 0.6 },
  { left: "35%", delay: 0.2, duration: 0.8 },
];

function WateringDroplets({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          {DROP_POSITIONS.map((drop, i) => (
            <motion.div
              key={i}
              initial={{ y: -8, opacity: 0, scaleX: 0.7 }}
              animate={{ y: 64, opacity: [0, 1, 1, 0], scaleX: 1 }}
              transition={{
                duration: drop.duration,
                delay: drop.delay,
                ease: "easeIn",
              }}
              className="absolute top-0 w-1.5 h-2.5 rounded-full bg-garden-cyan/70"
              style={{ left: drop.left }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────

export default function GardenPreview({
  plants,
  sky,
  totalGrowth,
  plantCount,
  className,
}: GardenPreviewProps) {
  const isEmpty = plants.length === 0;
  const [activePlantId, setActivePlantId] = useState<string | null>(null);
  const [wateringVisible, setWateringVisible] = useState(false);
  // plantRefs removed — using data-plant-id attribute for DOM queries

  // Listen for XP gain events — show watering animation
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const off = onXPGain(() => {
      clearTimeout(timer);
      setWateringVisible(true);
      timer = setTimeout(() => setWateringVisible(false), 1600);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);

  const skyClass = skyGradient(sky.brightness);
  const overlayGradient = skyOverlayGradient();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3, type: "spring", stiffness: 150 }}
      className={cn(
        "rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle overflow-hidden",
        className,
      )}
    >
      {/* Header */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between">
        <h2 className="font-serif text-base font-semibold text-garden-text">
          Growth Garden
        </h2>
        {!isEmpty && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-garden-text-muted">
              {plantCount} {plantCount === 1 ? "plant" : "plants"}
            </span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-garden-green-soft">
              <div className="h-1.5 w-1.5 rounded-full bg-garden-green animate-pulse" />
              <span className="font-mono text-[10px] text-garden-green">{totalGrowth}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Sky scene */}
      <div
        className={cn(
          "relative mx-3 mb-3 rounded-xl overflow-hidden bg-gradient-to-b",
          skyClass,
        )}
        style={{ minHeight: 180 }}
      >
        {/* Atmospheric time-of-day overlay */}
        {overlayGradient && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: overlayGradient }}
          />
        )}

        {/* Ground edge (organic SVG) */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full"
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          style={{ height: 40 }}
        >
          <path
            d="M0 20 Q50 10 100 18 Q150 25 200 15 Q250 8 300 20 Q350 28 400 16 L400 40 L0 40Z"
            fill="#1a2e22"
            opacity="0.8"
          />
          <path
            d="M0 30 Q80 22 160 28 Q240 34 320 26 Q380 22 400 28 L400 40 L0 40Z"
            fill="#0f1f18"
          />
        </svg>

        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-44 gap-2 relative z-10">
            <Sprout className="h-8 w-8 text-garden-green/40" />
            <p className="text-sm text-garden-text-muted">Plant your first seed</p>
          </div>
        ) : (
          <>
            {/* Firefly particles — only when plants exist */}
            {FIREFLY_CONFIGS.map((ff, i) => (
              <div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  left: ff.left,
                  top: ff.top,
                  width: i % 3 === 0 ? 3 : 2,
                  height: i % 3 === 0 ? 3 : 2,
                  background: "var(--color-garden-gold)",
                  boxShadow: "0 0 4px 2px rgba(212,168,67,0.5)",
                  animation: `${ff.anim} ${ff.duration} ${ff.delay} ease-in-out infinite`,
                  opacity: 0.2,
                }}
              />
            ))}

            {/* Watering droplets on XP gain */}
            <WateringDroplets visible={wateringVisible} />

            {/* Plants */}
            <div className="relative h-44">
              {plants.map((plant, i) => {
                const isActive = activePlantId === plant.pathId;
                return (
                  <div
                    key={plant.pathId}
                    data-plant-id={plant.pathId}
                    className="absolute"
                    style={{
                      left: `${(plant.position.x / 540) * 100}%`,
                      bottom: `${10 + (plant.position.y / 200) * 15}%`,
                    }}
                  >
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.2 + i * 0.15,
                        type: "spring",
                        stiffness: 150,
                        damping: 12,
                      }}
                      whileHover={{ scale: 1.1, y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActivePlantId(isActive ? null : plant.pathId)}
                      className={cn(
                        "relative cursor-pointer focus:outline-none",
                        "focus-visible:ring-2 focus-visible:ring-garden-gold/50 rounded-sm",
                      )}
                      style={{ opacity: Math.max(0.5, plant.vibrancy / 100) }}
                      aria-label={`${plant.pathTitle} — ${plant.stageLabel}, ${plant.growthStage}% growth`}
                      aria-expanded={isActive}
                    >
                      <PlantIllustration
                        growth={plant.growthStage}
                        domain={plant.domain}
                        size={60 + (plant.growthStage / 100) * 30}
                      />

                      {/* Selection ring */}
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute -inset-1 rounded-full border border-garden-gold/40 pointer-events-none"
                        />
                      )}
                    </motion.button>

                    {/* Plant detail popover */}
                    <AnimatePresence>
                      {isActive && (
                        <PlantDetail
                          plant={plant}
                          onClose={() => setActivePlantId(null)}
                          anchorRef={{ current: document.querySelector(`[data-plant-id="${plant.pathId}"]`) as HTMLDivElement | null }}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
