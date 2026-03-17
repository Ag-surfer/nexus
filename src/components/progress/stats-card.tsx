"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  level: number;
  title: string;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  totalLessons: number;
  totalLabs: number;
  totalHours: number;
  totalReviews: number;
  achievementCount: number;
  domains: { name: string; emoji: string; pathCount: number }[];
  className?: string;
}

const STAT_ITEMS = [
  { key: "streak", label: "Day Streak" },
  { key: "lessons", label: "Lessons" },
  { key: "labs", label: "Labs" },
  { key: "hours", label: "Hours" },
  { key: "reviews", label: "Reviews" },
  { key: "achievements", label: "Achievements" },
] as const;

export const StatsCard = forwardRef<HTMLDivElement, StatsCardProps>(
  function StatsCard(
    {
      level,
      title,
      totalXp,
      currentStreak,
      longestStreak,
      totalLessons,
      totalLabs,
      totalHours,
      totalReviews,
      achievementCount,
      domains,
      className,
    },
    ref,
  ) {
    const dateStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const statValues: Record<string, string> = {
      streak: String(currentStreak),
      lessons: String(totalLessons),
      labs: String(totalLabs),
      hours: `${totalHours}h`,
      reviews: String(totalReviews),
      achievements: String(achievementCount),
    };

    const statSubs: Record<string, string> = {
      streak: `${longestStreak} best`,
      lessons: "completed",
      labs: "completed",
      hours: "studied",
      reviews: "completed",
      achievements: "earned",
    };

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={cn("relative", className)}
        style={{
          width: 400,
          minHeight: 520,
          background: "linear-gradient(160deg, #0f1f18 0%, #070e0b 60%, #0b1410 100%)",
          borderRadius: 20,
          border: "1px solid rgba(212,168,67,0.25)",
          boxShadow:
            "0 0 0 1px rgba(212,168,67,0.08), 0 20px 60px rgba(7,14,11,0.8), 0 4px 16px rgba(212,168,67,0.08)",
          overflow: "hidden",
          padding: "28px 28px 0 28px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Ambient glow orbs */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: "rgba(212,168,67,0.07)",
            filter: "blur(40px)",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            bottom: 60,
            left: -40,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "rgba(155,114,207,0.06)",
            filter: "blur(36px)",
            pointerEvents: "none",
          }}
        />

        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <span
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.15em",
              color: "rgba(212,168,67,0.6)",
              textTransform: "uppercase",
            }}
          >
            NEXUS
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: 10,
              color: "rgba(139,154,143,0.7)",
              letterSpacing: "0.05em",
            }}
          >
            {dateStr}
          </span>
        </div>

        {/* Level hero */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: 64,
                fontWeight: 700,
                lineHeight: 1,
                color: "#D4A843",
                textShadow: "0 0 32px rgba(212,168,67,0.35)",
              }}
            >
              {level}
            </span>
            <span
              style={{
                fontFamily: "var(--font-serif, serif)",
                fontSize: 22,
                fontWeight: 600,
                color: "#E8E4DC",
                marginBottom: 4,
              }}
            >
              {title}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 13, color: "rgba(212,168,67,0.7)" }}>✦</span>
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: 13,
                fontWeight: 600,
                color: "#D4A843",
              }}
            >
              {totalXp.toLocaleString()} XP
            </span>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            background: "linear-gradient(90deg, transparent, rgba(212,168,67,0.2), transparent)",
            marginBottom: 24,
          }}
        />

        {/* Stats grid 2x3 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px 20px",
            marginBottom: 24,
          }}
        >
          {STAT_ITEMS.map((item) => (
            <div key={item.key} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span
                style={{
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: 26,
                  fontWeight: 700,
                  color: "#E8E4DC",
                  lineHeight: 1.1,
                }}
              >
                {statValues[item.key]}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-sans, sans-serif)",
                  fontSize: 10,
                  color: "rgba(139,154,143,0.9)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-sans, sans-serif)",
                  fontSize: 10,
                  color: "rgba(139,154,143,0.5)",
                }}
              >
                {statSubs[item.key]}
              </span>
            </div>
          ))}
        </div>

        {/* Domains section */}
        {domains.length > 0 && (
          <>
            <div
              style={{
                height: 1,
                background: "linear-gradient(90deg, transparent, rgba(212,168,67,0.12), transparent)",
                marginBottom: 16,
              }}
            />
            <div style={{ marginBottom: 20 }}>
              <span
                style={{
                  fontFamily: "var(--font-sans, sans-serif)",
                  fontSize: 10,
                  color: "rgba(139,154,143,0.6)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  display: "block",
                  marginBottom: 10,
                }}
              >
                Learning Domains
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
                {domains.map((d) => (
                  <span
                    key={d.name}
                    style={{
                      fontFamily: "var(--font-sans, sans-serif)",
                      fontSize: 13,
                      color: "#E8E4DC",
                    }}
                  >
                    {d.emoji}{" "}
                    <span style={{ color: "rgba(232,228,220,0.7)", fontSize: 11 }}>
                      {d.name} × {d.pathCount}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: "auto",
            paddingBottom: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              paddingBottom: 14,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: 10,
                color: "rgba(139,154,143,0.4)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              nexus.dev
            </span>
          </div>

          {/* Rainbow gradient bar */}
          <div
            style={{
              height: 5,
              borderRadius: "0 0 20px 20px",
              background:
                "linear-gradient(90deg, #D4A843 0%, #4A9D6E 30%, #5BB8C4 55%, #C45B7A 78%, #9B72CF 100%)",
              opacity: 0.85,
            }}
          />
        </div>
      </motion.div>
    );
  },
);
