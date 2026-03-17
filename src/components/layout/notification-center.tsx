"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Trophy,
  RotateCcw,
  TrendingUp,
  Sparkles,
  Flame,
  Shield,
  Zap,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Notification } from "@/services/db/schema";

const ICON_MAP: Record<string, React.ElementType> = {
  trophy: Trophy,
  "rotate-ccw": RotateCcw,
  "trending-up": TrendingUp,
  sparkles: Sparkles,
  flame: Flame,
  shield: Shield,
  zap: Zap,
  bell: Bell,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = (await res.json()) as {
          notifications: Notification[];
          unreadCount: number;
        };
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // silently fail — non-critical
    }
  }, []);

  // Initial fetch + poll every 30 seconds
  useEffect(() => {
    const initialTimer = setTimeout(() => void fetchNotifications(), 0);
    const interval = setInterval(() => void fetchNotifications(), 30000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [fetchNotifications]);

  // Refetch on XP/achievement events
  useEffect(() => {
    const handler = () => void fetchNotifications();
    document.addEventListener("nexus:xp-gain", handler);
    document.addEventListener("nexus:achievement", handler);
    return () => {
      document.removeEventListener("nexus:xp-gain", handler);
      document.removeEventListener("nexus:achievement", handler);
    };
  }, [fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const applyPatch = async (body: Record<string, unknown>) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          notifications: Notification[];
          unreadCount: number;
        };
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // silently fail
    }
  };

  const markAllRead = () => void applyPatch({ markAll: true });

  const handleItemClick = async (n: Notification) => {
    if (!n.read) await applyPatch({ ids: [n.id] });
    setOpen(false);
    if (n.href) router.push(n.href);
  };

  return (
    <div ref={panelRef} className="relative">
      {/* Bell button */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.95 }}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        className="relative rounded-lg p-2 text-garden-text-muted hover:text-garden-text hover:bg-garden-surface transition-colors focus:outline-none focus:ring-2 focus:ring-garden-gold/40"
      >
        <motion.div
          animate={unreadCount > 0 ? { scale: [1, 1.08, 1] } : {}}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Bell className="h-4 w-4" />
        </motion.div>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-garden-rose text-[9px] font-mono font-bold text-white leading-none"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={cn(
              "absolute right-0 top-[calc(100%+8px)] z-50 w-80",
              "rounded-2xl border border-garden-border-subtle shadow-xl",
              "bg-garden-surface/95 backdrop-blur-xl",
            )}
            role="dialog"
            aria-label="Notifications panel"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-garden-border-subtle">
              <span className="font-serif text-base font-semibold text-garden-text">
                Notifications
              </span>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead()}
                    className="text-xs text-garden-gold hover:text-garden-gold/80 transition-colors font-medium"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-0.5 text-garden-text-dim hover:text-garden-text transition-colors"
                  aria-label="Close notifications"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="max-h-[340px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-center px-4">
                  <Bell className="h-8 w-8 text-garden-text-dim/50" />
                  <p className="text-sm font-medium text-garden-text-muted">
                    All caught up!
                  </p>
                  <p className="text-xs text-garden-text-dim">
                    No new notifications
                  </p>
                </div>
              ) : (
                <ul>
                  {notifications.map((n, i) => {
                    const Icon = ICON_MAP[n.icon] ?? Bell;
                    return (
                      <motion.li
                        key={n.id}
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.2 }}
                      >
                        <button
                          type="button"
                          onClick={() => void handleItemClick(n)}
                          className={cn(
                            "w-full flex items-start gap-3 px-4 py-3 text-left",
                            "hover:bg-garden-surface-hover transition-colors duration-150",
                            "border-b border-garden-border-subtle last:border-b-0",
                            "focus:outline-none focus:bg-garden-surface-hover",
                          )}
                        >
                          {/* Unread dot */}
                          <span
                            className={cn(
                              "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                              n.read
                                ? "bg-transparent"
                                : "bg-garden-gold",
                            )}
                          />

                          {/* Icon */}
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                              n.read
                                ? "bg-garden-surface text-garden-text-dim"
                                : "bg-garden-gold/10 text-garden-gold",
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>

                          {/* Text */}
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "text-sm font-medium leading-snug",
                                n.read
                                  ? "text-garden-text-muted"
                                  : "text-garden-text",
                              )}
                            >
                              {n.title}
                            </p>
                            <p className="text-xs text-garden-text-dim mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                            <p className="text-[10px] text-garden-text-dim/60 mt-1 font-mono">
                              {timeAgo(n.createdAt)}
                            </p>
                          </div>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
