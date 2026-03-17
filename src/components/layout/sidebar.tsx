"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IconDashboard,
  IconLearn,
  IconLabs,
  IconProgress,
  IconReview,
  IconTrophy,
  IconNotes,
  IconDigest,
  IconChallenge,
  IconSkillMap,
  IconSettings,
  IconFlame,
  IconGrokpedia,
} from "@/components/icons/nav-icons";
import { SidebarLogo } from "./sidebar-logo";
import { NavItem } from "./nav-item";
import { onRefreshSidebar } from "@/lib/events";

const NAV_ITEMS = [
  { href: "/", icon: IconDashboard, label: "Dashboard", shortcut: "1" },
  { href: "/learn", icon: IconLearn, label: "Learn", shortcut: "2" },
  { href: "/labs", icon: IconLabs, label: "Labs", shortcut: "3" },
  { href: "/progress", icon: IconProgress, label: "Progress", shortcut: "4" },
  { href: "/review", icon: IconReview, label: "Review", shortcut: "5" },
  { href: "/achievements", icon: IconTrophy, label: "Achievements", shortcut: "6" },
  { href: "/notes", icon: IconNotes, label: "Notes", shortcut: "7" },
  { href: "/digest", icon: IconDigest, label: "Digest", shortcut: "8" },
  { href: "/challenge", icon: IconChallenge, label: "Challenge", shortcut: "9" },
  { href: "/skills", icon: IconSkillMap, label: "Skill Map" },
  { href: "/grokpedia", icon: IconGrokpedia, label: "Grokpedia" },
];

interface UserStats {
  level: number;
  title: string;
  totalXp: number;
  nextLevelXP: number;
  progress: number;
  currentStreak: number;
}

const sidebarVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: "easeOut" as const },
  },
};

const listVariants = {
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

export function Sidebar() {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});

    // Refresh on focus and custom events
    const refresh = () => {
      fetch("/api/me").then((r) => r.json()).then(setStats).catch(() => {});
    };
    window.addEventListener("focus", refresh);
    const unsub = onRefreshSidebar(refresh);
    return () => { window.removeEventListener("focus", refresh); unsub(); };
  }, []);

  return (
    <motion.aside
      initial="hidden"
      animate="visible"
      variants={sidebarVariants}
      className="hidden md:flex flex-col w-16 lg:w-60 h-screen sticky top-0 bg-garden-bg-deep border-r border-garden-border-subtle"
    >
      <SidebarLogo />

      <nav className="flex-1 px-2 py-4">
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}
        </motion.ul>
      </nav>

      {/* Settings at bottom */}
      <div className="px-2 pb-2">
        <NavItem href="/settings" icon={IconSettings} label="Settings" />
      </div>

      {/* Live level display */}
      <div className="hidden lg:block px-4 py-4 border-t border-garden-border-subtle">
        {stats ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-garden-gold">
                  Lvl {stats.level}
                </span>
                <span className="font-serif text-xs text-garden-text-muted">
                  {stats.title}
                </span>
              </div>
              {stats.currentStreak > 0 && (
                <div className="flex items-center gap-0.5">
                  <IconFlame className="h-3 w-3" />
                  <span className="font-mono text-[10px] text-garden-gold">{stats.currentStreak}</span>
                </div>
              )}
            </div>

            {/* Mini XP bar */}
            <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.progress}%` }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{
                  background: "linear-gradient(90deg, var(--color-garden-green-dim), var(--color-garden-gold))",
                }}
              />
            </div>

            <p className="font-mono text-[10px] text-garden-text-faint tabular-nums">
              {stats.totalXp.toLocaleString()} / {stats.nextLevelXP.toLocaleString()} XP
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="h-3 w-20 rounded bg-garden-surface-hover animate-pulse" />
            <div className="h-1.5 w-full rounded-full bg-garden-surface-hover animate-pulse" />
          </div>
        )}
      </div>
    </motion.aside>
  );
}
