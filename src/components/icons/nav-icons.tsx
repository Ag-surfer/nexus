/**
 * Duolingo-style 3D gradient SVG icons for navigation.
 * Each icon has:
 * - Rounded chunky shapes
 * - Linear gradients for depth
 * - Soft inner shadows / highlights
 * - Consistent 24x24 viewBox
 *
 * These match the LucideIcon interface: (props: { className?: string }) => JSX.Element
 */

import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

// ── Dashboard ─────────────────────────────────────────────────
export function IconDashboard({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="dash-g1" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD700" />
          <stop offset="1" stopColor="#D4A843" />
        </linearGradient>
        <linearGradient id="dash-g2" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E8C84A" />
          <stop offset="1" stopColor="#B8922E" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="8" height="8" rx="2.5" fill="url(#dash-g1)" />
      <rect x="13" y="3" width="8" height="8" rx="2.5" fill="url(#dash-g2)" opacity="0.7" />
      <rect x="3" y="13" width="8" height="8" rx="2.5" fill="url(#dash-g2)" opacity="0.7" />
      <rect x="13" y="13" width="8" height="8" rx="2.5" fill="url(#dash-g1)" />
      {/* Highlight */}
      <rect x="4" y="4" width="6" height="2" rx="1" fill="white" opacity="0.3" />
      <rect x="14" y="14" width="6" height="2" rx="1" fill="white" opacity="0.3" />
    </svg>
  );
}

// ── Learn / Book ──────────────────────────────────────────────
export function IconLearn({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="learn-g" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6BC88F" />
          <stop offset="1" stopColor="#3A8F6A" />
        </linearGradient>
      </defs>
      <path d="M4 19.5V5.5C4 4.67 4.67 4 5.5 4H18.5C19.33 4 20 4.67 20 5.5V18.5C20 19.33 19.33 20 18.5 20H5.5" fill="url(#learn-g)" />
      <path d="M4 19.5C4 18.67 4.67 18 5.5 18H20" stroke="#2D7A58" strokeWidth="1.5" strokeLinecap="round" />
      {/* Pages */}
      <rect x="7" y="7" width="8" height="1.5" rx="0.75" fill="white" opacity="0.5" />
      <rect x="7" y="10" width="6" height="1.5" rx="0.75" fill="white" opacity="0.35" />
      <rect x="7" y="13" width="7" height="1.5" rx="0.75" fill="white" opacity="0.25" />
      {/* Spine highlight */}
      <path d="M4 5V19" stroke="white" strokeWidth="0.5" opacity="0.3" />
    </svg>
  );
}

// ── Labs / Terminal ───────────────────────────────────────────
export function IconLabs({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="lab-g" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7EC8E3" />
          <stop offset="1" stopColor="#2E8BC0" />
        </linearGradient>
      </defs>
      <rect x="3" y="4" width="18" height="16" rx="3" fill="url(#lab-g)" />
      {/* Screen highlight */}
      <rect x="4" y="5" width="16" height="5" rx="1.5" fill="white" opacity="0.15" />
      {/* Terminal prompt */}
      <path d="M7 10L10 12.5L7 15" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      <rect x="12" y="14" width="5" height="1.5" rx="0.75" fill="white" opacity="0.5" />
    </svg>
  );
}

// ── Progress / Chart ──────────────────────────────────────────
export function IconProgress({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="prog-g" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#8B6FC0" />
        </linearGradient>
      </defs>
      {/* Bars */}
      <rect x="4" y="14" width="4" height="7" rx="1.5" fill="url(#prog-g)" opacity="0.5" />
      <rect x="10" y="9" width="4" height="12" rx="1.5" fill="url(#prog-g)" opacity="0.75" />
      <rect x="16" y="4" width="4" height="17" rx="1.5" fill="url(#prog-g)" />
      {/* Highlights */}
      <rect x="5" y="15" width="2" height="2" rx="0.5" fill="white" opacity="0.3" />
      <rect x="11" y="10" width="2" height="2" rx="0.5" fill="white" opacity="0.3" />
      <rect x="17" y="5" width="2" height="2" rx="0.5" fill="white" opacity="0.3" />
    </svg>
  );
}

// ── Review / Rotate ───────────────────────────────────────────
export function IconReview({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="rev-g" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C4A8FF" />
          <stop offset="1" stopColor="#8B6FC0" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="8" stroke="url(#rev-g)" strokeWidth="2.5" strokeDasharray="4 2" />
      <path d="M12 4C16.4 4 20 7.6 20 12" stroke="url(#rev-g)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Arrow */}
      <path d="M17 7L20 12L15 12" fill="url(#rev-g)" />
      {/* Center brain dot */}
      <circle cx="12" cy="12" r="2.5" fill="url(#rev-g)" />
      <circle cx="12" cy="12" r="1" fill="white" opacity="0.5" />
    </svg>
  );
}

// ── Achievements / Trophy ─────────────────────────────────────
export function IconTrophy({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="trophy-g" x1="6" y1="3" x2="18" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD700" />
          <stop offset="1" stopColor="#D4A843" />
        </linearGradient>
      </defs>
      {/* Cup */}
      <path d="M7 4H17V10C17 13.3 14.8 16 12 16C9.2 16 7 13.3 7 10V4Z" fill="url(#trophy-g)" />
      {/* Handles */}
      <path d="M7 6H5C4 6 3 7 3 8.5C3 10 4 11 5 11H7" stroke="url(#trophy-g)" strokeWidth="1.5" fill="none" />
      <path d="M17 6H19C20 6 21 7 21 8.5C21 10 20 11 19 11H17" stroke="url(#trophy-g)" strokeWidth="1.5" fill="none" />
      {/* Base */}
      <rect x="10" y="16" width="4" height="2" rx="0.5" fill="url(#trophy-g)" />
      <rect x="8" y="18" width="8" height="2" rx="1" fill="url(#trophy-g)" opacity="0.8" />
      {/* Star */}
      <path d="M12 7L13 9.5L15.5 9.5L13.5 11L14.2 13.5L12 12L9.8 13.5L10.5 11L8.5 9.5L11 9.5Z" fill="white" opacity="0.4" />
      {/* Highlight */}
      <path d="M8 5H11V6H8Z" fill="white" opacity="0.3" rx="0.5" />
    </svg>
  );
}

// ── Notes / Notebook ──────────────────────────────────────────
export function IconNotes({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="note-g" x1="5" y1="3" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6BC88F" />
          <stop offset="1" stopColor="#3A8F6A" />
        </linearGradient>
      </defs>
      {/* Page */}
      <path d="M6 3H15L19 7V19C19 20.1 18.1 21 17 21H6C4.9 21 4 20.1 4 19V5C4 3.9 4.9 3 6 3Z" fill="url(#note-g)" />
      {/* Fold */}
      <path d="M15 3V7H19" fill="#2D7A58" opacity="0.4" />
      {/* Lines */}
      <rect x="7" y="10" width="8" height="1.2" rx="0.6" fill="white" opacity="0.5" />
      <rect x="7" y="13" width="6" height="1.2" rx="0.6" fill="white" opacity="0.35" />
      <rect x="7" y="16" width="7" height="1.2" rx="0.6" fill="white" opacity="0.25" />
      {/* Pen */}
      <circle cx="18" cy="18" r="3.5" fill="#D4A843" />
      <path d="M16.8 19.2L17.5 16.5L19.5 18.5Z" fill="white" opacity="0.6" />
    </svg>
  );
}

// ── Digest / Chart Bar ────────────────────────────────────────
export function IconDigest({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="dig-g" x1="3" y1="20" x2="21" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5DADE2" />
          <stop offset="1" stopColor="#2E8BC0" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="url(#dig-g)" opacity="0.15" stroke="url(#dig-g)" strokeWidth="1.5" />
      {/* Bars */}
      <rect x="5.5" y="13" width="2.5" height="5.5" rx="1" fill="url(#dig-g)" opacity="0.6" />
      <rect x="9" y="9" width="2.5" height="9.5" rx="1" fill="url(#dig-g)" opacity="0.8" />
      <rect x="12.5" y="11" width="2.5" height="7.5" rx="1" fill="url(#dig-g)" opacity="0.7" />
      <rect x="16" y="6" width="2.5" height="12.5" rx="1" fill="url(#dig-g)" />
      {/* Trend line */}
      <path d="M6 12L10 8L14 10L18 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
    </svg>
  );
}

// ── Challenge / Lightning ─────────────────────────────────────
export function IconChallenge({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="zap-g" x1="10" y1="2" x2="14" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD700" />
          <stop offset="0.5" stopColor="#FF8C00" />
          <stop offset="1" stopColor="#E07A8F" />
        </linearGradient>
      </defs>
      {/* Glow circle */}
      <circle cx="12" cy="12" r="9" fill="url(#zap-g)" opacity="0.12" />
      {/* Bolt */}
      <path d="M13 2L5 14H11L10 22L19 10H13L13 2Z" fill="url(#zap-g)" />
      {/* Highlight */}
      <path d="M13 2L9 9H12L11 14" stroke="white" strokeWidth="0.8" opacity="0.4" strokeLinecap="round" />
    </svg>
  );
}

// ── Skill Map ─────────────────────────────────────────────────
export function IconSkillMap({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="map-g" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D4A843" />
          <stop offset="0.5" stopColor="#6BC88F" />
          <stop offset="1" stopColor="#5DADE2" />
        </linearGradient>
      </defs>
      {/* Nodes */}
      <circle cx="12" cy="6" r="3" fill="#D4A843" />
      <circle cx="6" cy="14" r="2.5" fill="#6BC88F" />
      <circle cx="18" cy="14" r="2.5" fill="#5DADE2" />
      <circle cx="9" cy="20" r="2" fill="#A78BFA" />
      <circle cx="15" cy="20" r="2" fill="#E07A8F" />
      {/* Connections */}
      <line x1="12" y1="9" x2="6" y2="12" stroke="url(#map-g)" strokeWidth="1.5" opacity="0.5" />
      <line x1="12" y1="9" x2="18" y2="12" stroke="url(#map-g)" strokeWidth="1.5" opacity="0.5" />
      <line x1="6" y1="16" x2="9" y2="18.5" stroke="url(#map-g)" strokeWidth="1.2" opacity="0.4" />
      <line x1="18" y1="16" x2="15" y2="18.5" stroke="url(#map-g)" strokeWidth="1.2" opacity="0.4" />
      {/* Node highlights */}
      <circle cx="11" cy="5" r="1" fill="white" opacity="0.4" />
    </svg>
  );
}

// ── Settings / Gear ───────────────────────────────────────────
export function IconSettings({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="set-g" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8A9A8E" />
          <stop offset="1" stopColor="#5A6B5E" />
        </linearGradient>
      </defs>
      {/* Outer gear */}
      <path d="M12 2L14 5.5L18 5L17.5 9L21 11L18.5 13.5L20 17L16.5 17.5L15 21L12 19L9 21L7.5 17.5L4 17L5.5 13.5L3 11L6.5 9L6 5L10 5.5Z" fill="url(#set-g)" />
      {/* Inner circle */}
      <circle cx="12" cy="12" r="3.5" fill="#1A2420" />
      <circle cx="12" cy="12" r="2" fill="url(#set-g)" opacity="0.6" />
      {/* Highlight */}
      <circle cx="10.5" cy="10.5" r="1" fill="white" opacity="0.25" />
    </svg>
  );
}

// ── Grokpedia / Galaxy ────────────────────────────────────────
export function IconGrokpedia({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="grok-g1" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1e3a8a" />
          <stop offset="0.5" stopColor="#00d4ff" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
        <linearGradient id="grok-g2" x1="8" y1="8" x2="16" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00d4ff" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      {/* Outer galaxy ring — elliptical orbit */}
      <ellipse cx="12" cy="12" rx="9" ry="4.5" stroke="url(#grok-g1)" strokeWidth="1.8" opacity="0.6" />
      {/* Cross ring at angle */}
      <ellipse cx="12" cy="12" rx="9" ry="4.5" stroke="url(#grok-g1)" strokeWidth="1.2" opacity="0.35"
        transform="rotate(60 12 12)" />
      {/* Galaxy core */}
      <circle cx="12" cy="12" r="3" fill="url(#grok-g2)" />
      <circle cx="12" cy="12" r="1.5" fill="white" opacity="0.5" />
      {/* Star sparkles */}
      <circle cx="5" cy="6" r="0.8" fill="#00d4ff" opacity="0.7" />
      <circle cx="19" cy="7" r="0.6" fill="#a855f7" opacity="0.65" />
      <circle cx="6" cy="18" r="0.6" fill="#00d4ff" opacity="0.5" />
      <circle cx="20" cy="17" r="0.8" fill="#a855f7" opacity="0.6" />
      <circle cx="4" cy="12" r="0.5" fill="white" opacity="0.4" />
      <circle cx="20" cy="12" r="0.5" fill="white" opacity="0.4" />
    </svg>
  );
}

// ── Flame (for streak) ────────────────────────────────────────
export function IconFlame({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <defs>
        <linearGradient id="flame-g" x1="12" y1="22" x2="12" y2="2" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D4A843" />
          <stop offset="0.5" stopColor="#FF8C00" />
          <stop offset="1" stopColor="#FF4500" />
        </linearGradient>
      </defs>
      <path d="M12 2C12 2 5 10 5 15C5 19 8 22 12 22C16 22 19 19 19 15C19 10 12 2 12 2Z" fill="url(#flame-g)" />
      <path d="M12 10C12 10 9 14 9 16.5C9 18.5 10.3 20 12 20C13.7 20 15 18.5 15 16.5C15 14 12 10 12 10Z" fill="#FFD700" opacity="0.6" />
      {/* Inner glow */}
      <ellipse cx="11" cy="14" rx="1.5" ry="2" fill="white" opacity="0.2" />
    </svg>
  );
}
