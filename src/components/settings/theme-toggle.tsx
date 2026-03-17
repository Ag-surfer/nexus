"use client";

import { useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

const STORAGE_KEY = "nexus-theme";

function subscribeToNothing() { return () => {}; }
function getClientSnapshot() { return true; }
function getServerSnapshot() { return false; }

function getInitialTheme(): Theme {
  if (typeof document !== "undefined") {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }
  return "dark";
}

export function ThemeToggle({ className }: { className?: string }) {
  const mounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  function applyTheme(next: Theme) {
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage might be unavailable in some contexts
    }
    setTheme(next);
  }

  const options: { value: Theme; label: string; Icon: typeof Sun }[] = [
    { value: "light", label: "Garden Light", Icon: Sun },
    { value: "dark", label: "Garden Dark", Icon: Moon },
  ];

  if (!mounted) {
    // Render a stable placeholder that matches SSR (no class active)
    return (
      <div
        className={cn(
          "flex gap-1.5 rounded-xl border border-garden-border-subtle bg-garden-bg p-1",
          className
        )}
        aria-label="Theme switcher loading"
      >
        {options.map((o) => (
          <div
            key={o.value}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 h-9"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "relative flex gap-1.5 rounded-xl border border-garden-border-subtle bg-garden-bg p-1",
        className
      )}
    >
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            role="radio"
            aria-checked={active}
            onClick={() => applyTheme(value)}
            className={cn(
              "relative flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2",
              "text-sm font-medium transition-colors duration-200 focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-garden-gold/40 focus-visible:ring-offset-1",
              "focus-visible:ring-offset-garden-bg",
              active
                ? "text-garden-gold"
                : "text-garden-text-muted hover:text-garden-text"
            )}
          >
            {active && (
              <motion.div
                layoutId="theme-pill"
                className="absolute inset-0 rounded-lg bg-garden-gold-soft border border-garden-gold/20"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
