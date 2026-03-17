"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// ── Animated Logo Mark ──────────────────────────────────────────────
export function NexusLogo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <motion.circle
        cx="32" cy="32" r="28"
        stroke="var(--color-garden-gold)"
        strokeWidth="2"
        strokeDasharray="4 4"
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />
      <motion.path
        d="M32 12 C20 20, 16 32, 32 40 C48 32, 44 20, 32 12Z"
        fill="var(--color-garden-green)"
        fillOpacity="0.3"
        stroke="var(--color-garden-green)"
        strokeWidth="1.5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
      />
      <motion.path
        d="M32 40 L32 52"
        stroke="var(--color-garden-green-dim)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.5 }}
      />
      <motion.circle
        cx="32" cy="12"
        r="3"
        fill="var(--color-garden-gold)"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.5, type: "spring", stiffness: 300 }}
      />
    </svg>
  );
}

// ── Agent Avatars ────────────────────────────────────────────────────
function AgentBase({ children, color, glow, className }: {
  children: React.ReactNode;
  color: string;
  glow: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <div className={cn("absolute inset-0 rounded-2xl blur-xl opacity-40", glow)} />
      <div className={cn(
        "relative flex items-center justify-center rounded-2xl",
        "bg-gradient-to-br border border-white/5",
        color,
      )}>
        {children}
      </div>
    </div>
  );
}

export function AtlasAvatar({ size = 48 }: { size?: number }) {
  return (
    <AgentBase
      color="from-garden-cyan/20 to-garden-cyan/5"
      glow="bg-garden-cyan"
      className={`h-[${size}px] w-[${size}px]`}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 32 32" fill="none">
        <motion.path
          d="M16 4L28 12V20L16 28L4 20V12L16 4Z"
          stroke="var(--color-garden-cyan)"
          strokeWidth="1.5"
          fill="var(--color-garden-cyan)"
          fillOpacity="0.1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2 }}
        />
        <circle cx="16" cy="16" r="3" fill="var(--color-garden-cyan)" fillOpacity="0.6" />
        <motion.circle
          cx="16" cy="16" r="6"
          stroke="var(--color-garden-cyan)"
          strokeWidth="0.5"
          strokeDasharray="2 2"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
      </svg>
    </AgentBase>
  );
}

export function SocratesAvatar({ size = 48 }: { size?: number }) {
  return (
    <AgentBase
      color="from-garden-violet/20 to-garden-violet/5"
      glow="bg-garden-violet"
      className={`h-[${size}px] w-[${size}px]`}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 32 32" fill="none">
        <motion.path
          d="M8 24C8 24 12 20 16 14C20 8 24 6 24 6"
          stroke="var(--color-garden-violet)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5 }}
        />
        <motion.circle cx="24" cy="6" r="3" fill="var(--color-garden-violet)" fillOpacity="0.6"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: "spring" }}
        />
        <motion.circle cx="8" cy="24" r="2" fill="var(--color-garden-violet)" fillOpacity="0.4"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: "spring" }}
        />
        <motion.path d="M16 14L20 18M16 14L12 10"
          stroke="var(--color-garden-violet)" strokeWidth="1" strokeLinecap="round" fill="none" strokeOpacity="0.4"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 1 }}
        />
      </svg>
    </AgentBase>
  );
}

// ── Animated Plant Illustrations — unique species per domain ─────────

function SunflowerPlant({ growth, size }: { growth: number; size: number }) {
  const stemH = 12 + (growth / 100) * 32;
  const hasBloom = growth >= 50;
  const petalCount = growth >= 80 ? 10 : growth >= 60 ? 7 : 5;
  const leafCount = Math.floor(growth / 25);
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <linearGradient id="sf-stem" x1="40" y1="72" x2="40" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2D7A58" /><stop offset="1" stopColor="#4A9D6E" />
        </linearGradient>
        <linearGradient id="sf-petal" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FFD700" /><stop offset="1" stopColor="#D4A843" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="73" rx="14" ry="3" fill="#2D7A58" fillOpacity="0.15" />
      <motion.line x1="40" y1="72" x2="40" y2={72 - stemH} stroke="url(#sf-stem)" strokeWidth="3" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
      {Array.from({ length: leafCount }).map((_, i) => {
        const y = 72 - stemH * ((i + 1) / (leafCount + 1));
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <motion.path key={i} d={`M40,${y} Q${40 + side * 14},${y - 4} ${40 + side * 18},${y + 2}`}
            stroke="#4A9D6E" strokeWidth="2" fill="#4A9D6E" fillOpacity="0.4" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.15 }} />
        );
      })}
      {hasBloom && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: "spring", stiffness: 200 }}>
          {Array.from({ length: petalCount }).map((_, i) => {
            const angle = (i / petalCount) * 360;
            const rad = (angle * Math.PI) / 180;
            const px = 40 + Math.cos(rad) * 9;
            const py = (72 - stemH) + Math.sin(rad) * 9;
            return <ellipse key={i} cx={px} cy={py} rx="5.5" ry="3" fill="url(#sf-petal)" fillOpacity={0.85}
              transform={`rotate(${angle} ${px} ${py})`} />;
          })}
          <circle cx="40" cy={72 - stemH} r="5" fill="#8B5E2B" />
          <circle cx="40" cy={72 - stemH} r="3.5" fill="#6B4423" />
          <circle cx="38.5" cy={71 - stemH} r="1" fill="white" fillOpacity="0.2" />
        </motion.g>
      )}
    </svg>
  );
}

function EvergreenPlant({ growth, size }: { growth: number; size: number }) {
  const layers = growth >= 80 ? 4 : growth >= 50 ? 3 : growth >= 25 ? 2 : 1;
  const treeH = 15 + (growth / 100) * 35;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <linearGradient id="ev-tree" x1="40" y1="10" x2="40" y2="70" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7EC8E3" /><stop offset="0.5" stopColor="#2E8BC0" /><stop offset="1" stopColor="#1A6B8A" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="73" rx="10" ry="2.5" fill="#2E8BC0" fillOpacity="0.12" />
      <motion.rect x="37.5" y={72 - treeH * 0.2} width="5" height={treeH * 0.25} rx="1.5" fill="#5B3A1A"
        initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.6 }} style={{ transformOrigin: "center bottom" }} />
      {Array.from({ length: layers }).map((_, i) => {
        const layerY = 72 - treeH * 0.2 - (i + 1) * (treeH * 0.2);
        const w = 28 - i * 5;
        return (
          <motion.path key={i} d={`M${40 - w / 2},${layerY + 12} L40,${layerY} L${40 + w / 2},${layerY + 12}Z`}
            fill="url(#ev-tree)" fillOpacity={0.7 + i * 0.08}
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.2, type: "spring" }} style={{ transformOrigin: `40px ${layerY + 6}px` }} />
        );
      })}
      {growth >= 70 && <circle cx="44" cy={72 - treeH * 0.5} r="2" fill="#FFD700" fillOpacity="0.6" />}
      {growth >= 90 && <circle cx="36" cy={72 - treeH * 0.65} r="1.5" fill="#FF6B6B" fillOpacity="0.5" />}
    </svg>
  );
}

function RosePlant({ growth, size }: { growth: number; size: number }) {
  const stemH = 10 + (growth / 100) * 30;
  const hasRose = growth >= 40;
  const petalLayers = growth >= 80 ? 3 : growth >= 60 ? 2 : 1;
  const thornCount = Math.floor(growth / 30);
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="rose-bloom" cx="0.4" cy="0.3">
          <stop stopColor="#FF8FA3" /><stop offset="0.5" stopColor="#E07A8F" /><stop offset="1" stopColor="#C45B7A" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="73" rx="12" ry="2.5" fill="#3A7D58" fillOpacity="0.15" />
      <motion.path d={`M40,72 Q42,${72 - stemH * 0.5} 40,${72 - stemH}`}
        stroke="#3A7D58" strokeWidth="2.5" fill="none" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
      {Array.from({ length: thornCount }).map((_, i) => {
        const ty = 72 - stemH * ((i + 1) / (thornCount + 1));
        const side = i % 2 === 0 ? -1 : 1;
        return <line key={i} x1="40" y1={ty} x2={40 + side * 4} y2={ty - 3} stroke="#3A7D58" strokeWidth="1.5" strokeLinecap="round" />;
      })}
      {growth >= 20 && (
        <motion.path d="M40,55 Q32,52 30,57 Q28,62 35,60" stroke="#4A9D6E" strokeWidth="1.5" fill="#4A9D6E" fillOpacity="0.3"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6 }} />
      )}
      {hasRose && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: "spring", stiffness: 180 }}>
          {Array.from({ length: petalLayers }).map((_, layer) =>
            Array.from({ length: 5 + layer }).map((__, p) => {
              const angle = (p / (5 + layer)) * 360 + layer * 30;
              const rad = (angle * Math.PI) / 180;
              const dist = 4 + layer * 3;
              const px = 40 + Math.cos(rad) * dist;
              const py = (72 - stemH) + Math.sin(rad) * dist;
              return <ellipse key={`${layer}-${p}`} cx={px} cy={py} rx={3 + layer} ry={2 + layer * 0.5}
                fill="url(#rose-bloom)" fillOpacity={0.9 - layer * 0.15}
                transform={`rotate(${angle} ${px} ${py})`} />;
            })
          )}
          <circle cx="40" cy={72 - stemH} r="2.5" fill="#E07A8F" />
          <circle cx="39" cy={71 - stemH} r="0.8" fill="white" fillOpacity="0.3" />
        </motion.g>
      )}
    </svg>
  );
}

function CherryBlossomPlant({ growth, size }: { growth: number; size: number }) {
  const trunkH = 8 + (growth / 100) * 25;
  const branchCount = growth >= 60 ? 3 : growth >= 30 ? 2 : 1;
  const blossomCount = Math.floor((growth / 100) * 12);
  const positions = [
    [55, 72 - trunkH * 0.65], [58, 72 - trunkH * 0.55], [52, 72 - trunkH * 0.75],
    [24, 72 - trunkH * 0.45], [22, 72 - trunkH * 0.35], [28, 72 - trunkH * 0.55],
    [48, 72 - trunkH - 4], [53, 72 - trunkH - 2], [42, 72 - trunkH + 2],
    [35, 72 - trunkH * 0.85], [44, 72 - trunkH * 0.9], [38, 72 - trunkH * 0.6],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <defs>
        <linearGradient id="cb-trunk" x1="40" y1="72" x2="40" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5B3A1A" /><stop offset="1" stopColor="#8B5E2B" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="73" rx="16" ry="3" fill="#5B3A1A" fillOpacity="0.12" />
      <motion.line x1="40" y1="72" x2="40" y2={72 - trunkH} stroke="url(#cb-trunk)" strokeWidth="3.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
      {branchCount >= 1 && (
        <motion.path d={`M40,${72 - trunkH * 0.7} Q55,${72 - trunkH * 0.9} 58,${72 - trunkH * 0.6}`}
          stroke="#8B5E2B" strokeWidth="2" fill="none" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6 }} />
      )}
      {branchCount >= 2 && (
        <motion.path d={`M40,${72 - trunkH * 0.5} Q25,${72 - trunkH * 0.7} 22,${72 - trunkH * 0.4}`}
          stroke="#8B5E2B" strokeWidth="2" fill="none" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8 }} />
      )}
      {branchCount >= 3 && (
        <motion.path d={`M40,${72 - trunkH} Q50,${72 - trunkH - 8} 55,${72 - trunkH - 5}`}
          stroke="#8B5E2B" strokeWidth="1.5" fill="none" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1 }} />
      )}
      {Array.from({ length: blossomCount }).map((_, i) => {
        const [bx, by] = positions[i % positions.length];
        const s = 2.5 + (i % 3) * 0.5;
        return (
          <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.2 + i * 0.08, type: "spring" }}>
            {[0, 72, 144, 216, 288].map((a) => {
              const pr = (a * Math.PI) / 180;
              return <ellipse key={a} cx={bx + Math.cos(pr) * s} cy={by + Math.sin(pr) * s}
                rx={s * 0.7} ry={s * 0.4} fill="#DDA0DD" fillOpacity={0.7}
                transform={`rotate(${a} ${bx + Math.cos(pr) * s} ${by + Math.sin(pr) * s})`} />;
            })}
            <circle cx={bx} cy={by} r={s * 0.35} fill="#FFB6C1" />
          </motion.g>
        );
      })}
    </svg>
  );
}

export function PlantIllustration({ growth, domain, size = 80 }: { growth: number; domain: string; size?: number }) {
  switch (domain) {
    case "cs": return <SunflowerPlant growth={growth} size={size} />;
    case "infrastructure": return <EvergreenPlant growth={growth} size={size} />;
    case "security": return <RosePlant growth={growth} size={size} />;
    case "ai-ml": return <CherryBlossomPlant growth={growth} size={size} />;
    default: return <SunflowerPlant growth={growth} size={size} />;
  }
}

// ── Animated Achievement Ring ────────────────────────────────────────
export function AchievementRing({
  rarity,
  earned,
  children,
  className,
}: {
  rarity: string;
  earned: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const ringColor: Record<string, string> = {
    common: "var(--color-garden-green)",
    rare: "var(--color-garden-cyan)",
    epic: "var(--color-garden-violet)",
    legendary: "var(--color-garden-gold)",
  };
  const color = ringColor[rarity] ?? ringColor.common;

  return (
    <div className={cn("relative", className)}>
      {earned && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
          <motion.circle
            cx="50" cy="50" r="46"
            stroke={color}
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.6 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
          {rarity === "legendary" && (
            <motion.circle
              cx="50" cy="50" r="42"
              stroke={color}
              strokeWidth="0.5"
              strokeDasharray="3 3"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
          )}
        </svg>
      )}
      {children}
    </div>
  );
}

// ── Empty State Illustration ─────────────────────────────────────────
export function EmptyGardenIllustration({ className }: { className?: string }) {
  return (
    <svg width="120" height="80" viewBox="0 0 120 80" fill="none" className={className}>
      {/* Ground line */}
      <motion.path
        d="M10 65 Q30 60 60 65 Q90 70 110 65"
        stroke="var(--color-garden-green-dim)"
        strokeWidth="1.5"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2 }}
      />
      {/* Small seed */}
      <motion.ellipse
        cx="60" cy="58" rx="4" ry="3"
        fill="var(--color-garden-gold)"
        fillOpacity="0.5"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ delay: 1, duration: 0.6 }}
      />
      {/* Tiny sprout */}
      <motion.path
        d="M60 55 Q58 48 55 45 M60 55 Q62 48 65 45"
        stroke="var(--color-garden-green)"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.6 }}
        transition={{ delay: 1.5, duration: 1 }}
      />
      {/* Sparkles */}
      {[
        { x: 35, y: 30, delay: 2 },
        { x: 85, y: 25, delay: 2.3 },
        { x: 55, y: 20, delay: 2.6 },
      ].map((s, i) => (
        <motion.g key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
          transition={{ delay: s.delay, duration: 1.5, repeat: Infinity, repeatDelay: 3 }}>
          <line x1={s.x - 3} y1={s.y} x2={s.x + 3} y2={s.y} stroke="var(--color-garden-gold)" strokeWidth="0.8" />
          <line x1={s.x} y1={s.y - 3} x2={s.x} y2={s.y + 3} stroke="var(--color-garden-gold)" strokeWidth="0.8" />
        </motion.g>
      ))}
    </svg>
  );
}

// ── XP Burst Animation (for celebrations) ────────────────────────────
export function XPBurst({ amount, className }: { amount: number; className?: string }) {
  return (
    <motion.div
      className={cn("flex items-center gap-1", className)}
      initial={{ y: 0, opacity: 1, scale: 1 }}
      animate={{ y: -30, opacity: 0, scale: 1.3 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <motion.path
          d="M8 1L10 6L15 6.5L11 10L12.5 15L8 12L3.5 15L5 10L1 6.5L6 6L8 1Z"
          fill="var(--color-garden-gold)"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300 }}
        />
      </svg>
      <span className="font-mono text-sm font-bold text-garden-gold">+{amount}</span>
    </motion.div>
  );
}
