"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  RotateCcw,
  TrendingUp,
  Menu,
  X,
  Terminal,
  Trophy,
  StickyNote,
  BarChart3,
  Zap,
  Settings,
  Map,
  Telescope,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BOTTOM_TABS = [
  { href: "/", icon: LayoutDashboard, label: "Home" },
  { href: "/learn", icon: BookOpen, label: "Learn" },
  { href: "/review", icon: RotateCcw, label: "Review" },
  { href: "/progress", icon: TrendingUp, label: "Progress" },
];

const DRAWER_ITEMS = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/learn", icon: BookOpen, label: "Learn" },
  { href: "/labs", icon: Terminal, label: "Labs" },
  { href: "/progress", icon: TrendingUp, label: "Progress" },
  { href: "/review", icon: RotateCcw, label: "Review" },
  { href: "/achievements", icon: Trophy, label: "Achievements" },
  { href: "/notes", icon: StickyNote, label: "Notes" },
  { href: "/digest", icon: BarChart3, label: "Digest" },
  { href: "/challenge", icon: Zap, label: "Challenge" },
  { href: "/skills", icon: Map, label: "Skill Map" },
  { href: "/grokpedia", icon: Telescope, label: "Grokpedia" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function MobileNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* Bottom tab bar — mobile only */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-garden-bg-deep/95 backdrop-blur-lg border-t border-garden-border-subtle">
        <div className="flex items-center justify-around py-1.5 px-2">
          {BOTTOM_TABS.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors",
                  isActive ? "text-garden-gold" : "text-garden-text-faint",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[9px] font-medium">{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-garden-text-faint"
          >
            <Menu className="h-5 w-5" />
            <span className="text-[9px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* Full-screen drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-72 bg-garden-bg-deep border-r border-garden-border-subtle"
            >
              <div className="flex items-center justify-between p-4 border-b border-garden-border-subtle">
                <span className="font-serif text-lg font-bold text-garden-gold">NEXUS</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="py-2 overflow-y-auto">
                {DRAWER_ITEMS.map(({ href, icon: Icon, label }) => {
                  const isActive = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-garden-gold-soft text-garden-gold font-semibold"
                          : "text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
