"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SidebarLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 px-3 py-4", className)}>
      <motion.svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="shrink-0"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
      >
        <defs>
          <linearGradient id="leaf-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-garden-green)" />
            <stop offset="100%" stopColor="var(--color-garden-gold)" />
          </linearGradient>
          <filter id="leaf-glow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="orb-grad" cx="50%" cy="30%">
            <stop offset="0%" stopColor="var(--color-garden-gold)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-garden-gold)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient glow */}
        <circle cx="16" cy="16" r="14" fill="url(#orb-grad)" />

        {/* Outer ring */}
        <motion.circle
          cx="16" cy="16" r="14"
          stroke="var(--color-garden-border)"
          strokeWidth="0.5"
          fill="none"
          strokeDasharray="3 3"
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        />

        {/* Leaf shape */}
        <motion.path
          d="M16 3C16 3 26 7 26 17C26 23 22 28 16 28C16 28 16 20 16 16C16 12 12 8 6 6C6 6 10 3 16 3Z"
          fill="url(#leaf-grad)"
          filter="url(#leaf-glow)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.9, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
        />

        {/* Vein */}
        <path
          d="M16 28C16 28 16 20 16 16C16 12 12 8 6 6"
          stroke="var(--color-garden-gold)"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />

        {/* Accent dot */}
        <motion.circle
          cx="16" cy="4"
          r="1.5"
          fill="var(--color-garden-gold)"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </motion.svg>
      <span className="hidden lg:block font-serif text-lg font-bold text-garden-text tracking-wide">
        NEXUS
      </span>
    </div>
  );
}
