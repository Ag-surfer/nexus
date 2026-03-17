"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { onXPGain } from "@/lib/events";

/**
 * Garden Spirit — NEXUS's animated mascot/hero illustration.
 *
 * A living botanical scene in the hero section that:
 * - Shows a growing spirit tree based on user level
 * - Has floating pollen/particles
 * - Eyes follow cursor
 * - Celebrates on XP gain
 * - Changes mood based on streak
 */

interface GardenSpiritProps {
  level: number;
  currentStreak: number;
  className?: string;
}

export function GardenSpirit({ level, currentStreak, className }: GardenSpiritProps) {
  const [celebrating, setCelebrating] = useState(false);
  const [mouseX, setMouseX] = useState(0.5);

  // Tree grows with level
  const treeScale = Math.min(0.5 + (level / 50) * 0.5, 1.0);
  const leafCount = Math.min(3 + Math.floor(level / 3), 12);
  const hasFlowers = level >= 5;
  const hasFruit = level >= 15;
  const hasButterflies = level >= 10;
  const isHappy = currentStreak >= 3;

  // Listen for XP gain to trigger celebration
  useEffect(() => {
    return onXPGain(() => {
      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 2000);
    });
  }, []);

  // Track mouse for eye following
  useEffect(() => {
    function onMove(e: MouseEvent) {
      setMouseX(e.clientX / window.innerWidth);
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Eye position based on mouse
  const eyeOffsetX = (mouseX - 0.5) * 3;

  return (
    <div className={className}>
      <svg viewBox="0 0 200 200" className="w-full h-full" aria-label="NEXUS Garden Spirit">
        <defs>
          <linearGradient id="gs-trunk" x1="100" y1="180" x2="100" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3A2A14" />
            <stop offset="1" stopColor="#5B3A1A" />
          </linearGradient>
          <linearGradient id="gs-canopy" x1="60" y1="30" x2="140" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6BC88F" />
            <stop offset="0.5" stopColor="#4A9D6E" />
            <stop offset="1" stopColor="#2D7A58" />
          </linearGradient>
          <radialGradient id="gs-glow" cx="0.5" cy="0.5" r="0.5">
            <stop stopColor="#D4A843" stopOpacity="0.3" />
            <stop offset="1" stopColor="#D4A843" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gs-flower" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#FFD700" />
            <stop offset="1" stopColor="#D4A843" />
          </linearGradient>
        </defs>

        {/* Background glow */}
        <motion.circle
          cx="100" cy="100" r="80"
          fill="url(#gs-glow)"
          animate={celebrating ? { r: [80, 95, 80], opacity: [0.3, 0.6, 0.3] } : {}}
          transition={{ duration: 1.5 }}
        />

        {/* Ground */}
        <ellipse cx="100" cy="175" rx="60" ry="8" fill="#2D7A58" fillOpacity="0.2" />

        {/* Roots */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 0.5 }}
        >
          <path d="M95,172 Q80,180 65,178" stroke="#3A2A14" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M105,172 Q120,182 140,176" stroke="#3A2A14" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </motion.g>

        {/* Trunk */}
        <motion.path
          d={`M96,172 Q94,140 92,${172 - 70 * treeScale} Q100,${172 - 80 * treeScale} 108,${172 - 70 * treeScale} Q106,140 104,172Z`}
          fill="url(#gs-trunk)"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ transformOrigin: "100px 172px" }}
        />

        {/* Trunk texture lines */}
        <path d="M98,170 Q99,155 97,140" stroke="#2A1A0A" strokeWidth="0.5" fill="none" opacity="0.3" />
        <path d="M102,165 Q101,150 103,135" stroke="#2A1A0A" strokeWidth="0.5" fill="none" opacity="0.2" />

        {/* Canopy — organic blob shape */}
        <motion.path
          d={`M100,${95 - 20 * treeScale}
            C${60 - 10 * treeScale},${90 - 15 * treeScale}
              ${50 - 5 * treeScale},${115 - 10 * treeScale}
              ${70},${125 - 5 * treeScale}
            C${65},${135}
              ${75},${140}
              ${90},${135}
            C${95},${132}
              ${105},${132}
              ${110},${135}
            C${125},${140}
              ${135},${135}
              ${130},${125 - 5 * treeScale}
            C${150 + 5 * treeScale},${115 - 10 * treeScale}
              ${140 + 10 * treeScale},${90 - 15 * treeScale}
              100,${95 - 20 * treeScale}Z`}
          fill="url(#gs-canopy)"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8, type: "spring", stiffness: 150 }}
          style={{ transformOrigin: "100px 115px" }}
        />

        {/* Canopy highlight */}
        <ellipse cx="85" cy={100 - 10 * treeScale} rx="15" ry="10" fill="white" fillOpacity="0.07" />

        {/* Leaves (individual animated leaves around canopy) */}
        {Array.from({ length: leafCount }).map((_, i) => {
          const angle = (i / leafCount) * 360;
          const rad = (angle * Math.PI) / 180;
          const dist = 30 + (i % 3) * 8;
          const lx = 100 + Math.cos(rad) * dist;
          const ly = 110 - 15 * treeScale + Math.sin(rad) * dist * 0.6;
          return (
            <motion.ellipse
              key={i}
              cx={lx} cy={ly}
              rx="5" ry="3"
              fill="#6BC88F"
              fillOpacity={0.5 + (i % 3) * 0.15}
              transform={`rotate(${angle + 45} ${lx} ${ly})`}
              initial={{ scale: 0 }}
              animate={{
                scale: 1,
                y: celebrating ? [0, -3, 0] : 0,
              }}
              transition={{
                scale: { delay: 1 + i * 0.08, type: "spring" },
                y: celebrating ? { duration: 0.5, delay: i * 0.05 } : {},
              }}
            />
          );
        })}

        {/* Face — the personality! */}
        <g>
          {/* Eyes */}
          <motion.g
            animate={celebrating ? { scaleY: [1, 0.1, 1] } : {}}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            {/* Left eye */}
            <ellipse cx={90 + eyeOffsetX} cy={112 - 8 * treeScale} rx="4" ry={isHappy ? 4.5 : 4} fill="#1A2420" />
            <ellipse cx={90.5 + eyeOffsetX * 1.2} cy={111 - 8 * treeScale} rx="1.5" ry="1.5" fill="white" fillOpacity="0.8" />

            {/* Right eye */}
            <ellipse cx={110 + eyeOffsetX} cy={112 - 8 * treeScale} rx="4" ry={isHappy ? 4.5 : 4} fill="#1A2420" />
            <ellipse cx={110.5 + eyeOffsetX * 1.2} cy={111 - 8 * treeScale} rx="1.5" ry="1.5" fill="white" fillOpacity="0.8" />
          </motion.g>

          {/* Mouth — happy or neutral */}
          {isHappy ? (
            <motion.path
              d={`M92,${120 - 6 * treeScale} Q100,${126 - 6 * treeScale} 108,${120 - 6 * treeScale}`}
              stroke="#1A2420"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 1.5, duration: 0.5 }}
            />
          ) : (
            <line
              x1="95" y1={119 - 6 * treeScale}
              x2="105" y2={119 - 6 * treeScale}
              stroke="#1A2420"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          )}

          {/* Blush cheeks when happy */}
          {isHappy && (
            <>
              <circle cx={84} cy={117 - 6 * treeScale} r="4" fill="#E07A8F" fillOpacity="0.2" />
              <circle cx={116} cy={117 - 6 * treeScale} r="4" fill="#E07A8F" fillOpacity="0.2" />
            </>
          )}
        </g>

        {/* Flowers (level 5+) */}
        {hasFlowers && (
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.8, type: "spring" }}
          >
            {[
              { x: 68, y: 105 - 10 * treeScale },
              { x: 132, y: 108 - 10 * treeScale },
              { x: 78, y: 130 },
            ].map((pos, i) => (
              <g key={i}>
                {[0, 72, 144, 216, 288].map((a) => {
                  const pr = (a * Math.PI) / 180;
                  return (
                    <ellipse
                      key={a}
                      cx={pos.x + Math.cos(pr) * 4}
                      cy={pos.y + Math.sin(pr) * 4}
                      rx="3" ry="2"
                      fill="url(#gs-flower)"
                      fillOpacity="0.8"
                      transform={`rotate(${a} ${pos.x + Math.cos(pr) * 4} ${pos.y + Math.sin(pr) * 4})`}
                    />
                  );
                })}
                <circle cx={pos.x} cy={pos.y} r="2" fill="#8B5E2B" />
              </g>
            ))}
          </motion.g>
        )}

        {/* Fruit (level 15+) */}
        {hasFruit && (
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 2, type: "spring" }}
          >
            <circle cx="125" cy={118 - 5 * treeScale} r="5" fill="#E07A8F" />
            <circle cx="123.5" cy={116 - 5 * treeScale} r="1.5" fill="white" fillOpacity="0.3" />
            <circle cx="75" cy={122 - 5 * treeScale} r="4" fill="#FFD700" />
            <circle cx="73.5" cy={120 - 5 * treeScale} r="1.2" fill="white" fillOpacity="0.3" />
          </motion.g>
        )}

        {/* Butterflies (level 10+) */}
        {hasButterflies && (
          <>
            <motion.g
              animate={{
                x: [0, 15, -5, 10, 0],
                y: [0, -8, -12, -5, 0],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            >
              <g transform={`translate(55, ${75 - 10 * treeScale})`}>
                <ellipse cx="-4" cy="0" rx="4" ry="3" fill="#A78BFA" fillOpacity="0.7" transform="rotate(-20)" />
                <ellipse cx="4" cy="0" rx="4" ry="3" fill="#A78BFA" fillOpacity="0.7" transform="rotate(20)" />
                <ellipse cx="0" cy="0" rx="1" ry="2" fill="#5B3A1A" />
              </g>
            </motion.g>
            <motion.g
              animate={{
                x: [0, -10, 8, -3, 0],
                y: [0, -5, -10, -3, 0],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 3 }}
            >
              <g transform={`translate(145, ${80 - 8 * treeScale})`}>
                <ellipse cx="-3" cy="0" rx="3" ry="2.5" fill="#5DADE2" fillOpacity="0.6" transform="rotate(-25)" />
                <ellipse cx="3" cy="0" rx="3" ry="2.5" fill="#5DADE2" fillOpacity="0.6" transform="rotate(25)" />
                <ellipse cx="0" cy="0" rx="0.8" ry="1.5" fill="#1A2420" />
              </g>
            </motion.g>
          </>
        )}

        {/* Celebration sparkles */}
        {celebrating && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5 }}
          >
            {[
              { x: 70, y: 70 }, { x: 130, y: 65 }, { x: 100, y: 55 },
              { x: 60, y: 90 }, { x: 140, y: 85 },
            ].map((s, i) => (
              <motion.g
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 0], y: [0, -10] }}
                transition={{ delay: i * 0.1, duration: 1 }}
              >
                <line x1={s.x - 3} y1={s.y} x2={s.x + 3} y2={s.y} stroke="#FFD700" strokeWidth="1.5" />
                <line x1={s.x} y1={s.y - 3} x2={s.x} y2={s.y + 3} stroke="#FFD700" strokeWidth="1.5" />
              </motion.g>
            ))}
          </motion.g>
        )}

        {/* Floating pollen */}
        {[
          { x: 45, y: 60, d: 7 },
          { x: 155, y: 75, d: 9 },
          { x: 85, y: 45, d: 11 },
        ].map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x} cy={p.y} r="1.5"
            fill="#D4A843"
            fillOpacity="0.4"
            animate={{
              y: [0, -15, -5, -20, 0],
              x: [0, 8, -3, 5, 0],
              opacity: [0.2, 0.5, 0.3, 0.5, 0.2],
            }}
            transition={{ duration: p.d, repeat: Infinity, ease: "easeInOut", delay: i * 2 }}
          />
        ))}
      </svg>
    </div>
  );
}
