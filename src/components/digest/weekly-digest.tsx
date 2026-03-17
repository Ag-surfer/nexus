"use client";

import { motion } from "framer-motion";
import { Flame, TrendingUp, TrendingDown, BookOpen, Brain, Zap, CalendarDays, Lightbulb, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp } from "@/components/dashboard/use-count-up";
import { ActivityChart } from "./activity-chart";

/* ---- Types ---- */

interface DailyActivity {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  labsCompleted: number;
  minutesActive: number;
  reviewsCompleted: number;
}

interface DomainStat {
  domain: string;
  label: string;
  completed: number;
  total: number;
  color: string;
  bar: string;
}

export interface WeeklyDigestProps {
  weekActivity: DailyActivity[];
  totalXP: number;
  lessonsCompleted: number;
  reviewsCompleted: number;
  activeDays: number;
  avgXPPerActiveDay: number;
  xpChangePercent: number;
  currentStreak: number;
  domains: DomainStat[];
  dateRangeLabel: string;
  dailyGoalXP: number;
  className?: string;
}

/* ---- Hero Stat Card ---- */

interface HeroStatProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  displayValue?: string;
  accentText: string;
  accentBg: string;
  accentGlow: string;
  trend?: number;
  delay: number;
}

function HeroStat({ icon, label, value, displayValue, accentText, accentBg, accentGlow, trend, delay }: HeroStatProps) {
  const animated = useCountUp(value, { delay: 400 + delay * 120 });
  const shown = displayValue ?? animated.toLocaleString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1, type: "spring", stiffness: 200, damping: 20 }}
      whileHover={{ y: -3, transition: { type: "spring", stiffness: 400, damping: 15 } }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-5 group cursor-default",
        "bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle",
        "hover:border-garden-gold/20 transition-colors duration-200",
      )}
    >
      <div className={cn("absolute -top-8 -right-8 w-28 h-28 rounded-full blur-3xl pointer-events-none opacity-15 group-hover:opacity-30 transition-opacity duration-500", accentGlow)} />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl", accentBg)}>
            {icon}
          </div>
          <span className="font-sans text-xs text-garden-text-muted uppercase tracking-wider">{label}</span>
        </div>

        <div className="flex items-baseline gap-1.5">
          <span className={cn("font-mono text-2xl font-bold tabular-nums", accentText)}>{shown}</span>
        </div>

        {trend !== undefined && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay * 0.1 + 0.4 }}
            className={cn("mt-1.5 flex items-center gap-1 font-mono text-xs", trend >= 0 ? "text-garden-green" : "text-garden-rose")}
          >
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{trend >= 0 ? "+" : ""}{trend}% vs last week</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/* ---- Motivational message ---- */
function getMotivation(activeDays: number, xpChange: number): string {
  if (activeDays === 7) return "Perfect week — your garden is thriving.";
  if (activeDays >= 5 && xpChange > 0) return "Strong showing — momentum is building.";
  if (activeDays >= 3) return "Solid week — consistency is your superpower.";
  if (activeDays >= 1) return "Every seed planted counts — keep going.";
  return "A new week, a fresh start. Your garden awaits.";
}

/* ---- Circular progress ring ---- */
function ProgressRing({ percent, size = 72, strokeWidth = 6, color = "text-garden-gold" }: { percent: number; size?: number; strokeWidth?: number; color?: string }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(percent, 100) / 100);

  return (
    <svg width={size} height={size} className={cn("-rotate-90", color)}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="opacity-10" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor"
        strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      />
    </svg>
  );
}

/* ---- Main Component ---- */

const domainConfig: Record<string, { label: string; color: string; bar: string }> = {
  cs: { label: "Computer Science", color: "text-garden-gold", bar: "bg-garden-gold" },
  infrastructure: { label: "Infrastructure", color: "text-garden-cyan", bar: "bg-garden-cyan" },
  security: { label: "Security", color: "text-garden-rose", bar: "bg-garden-rose" },
  "ai-ml": { label: "AI / ML", color: "text-garden-violet", bar: "bg-garden-violet" },
};

const cardBase = "rounded-2xl p-5 bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle";

export default function WeeklyDigest({
  weekActivity,
  totalXP,
  lessonsCompleted,
  reviewsCompleted,
  activeDays,
  avgXPPerActiveDay,
  xpChangePercent,
  currentStreak,
  domains,
  dateRangeLabel,
  dailyGoalXP,
  className,
}: WeeklyDigestProps) {
  // Build 7-day chart data filling gaps
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const activityMap = new Map(weekActivity.map((d) => [d.date, d.xpEarned]));
  const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const chartDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    return {
      date: dateStr,
      xp: activityMap.get(dateStr) ?? 0,
      label: DAY_LABELS[d.getDay()] ?? "—",
      isToday: dateStr === todayStr,
    };
  });

  const emptyDay = { date: "", xp: 0, label: "—", isToday: false };
  const mostProductiveDay = chartDays.reduce((best, d) => (d.xp > best.xp ? d : best), chartDays[0] ?? emptyDay);
  const goalDaysMet = weekActivity.filter((d) => d.xpEarned >= dailyGoalXP).length;
  const goalHitRate = Math.round((goalDaysMet / 7) * 100);

  // Auto-generated insights
  const insights: { icon: React.ReactNode; text: string; tone: "positive" | "neutral" | "tip" }[] = [];

  if (mostProductiveDay.xp > 0) {
    insights.push({
      icon: <Zap className="h-4 w-4 text-garden-gold" />,
      text: `Your most productive day was ${mostProductiveDay.label} with ${mostProductiveDay.xp.toLocaleString()} XP earned.`,
      tone: "positive",
    });
  }

  if (reviewsCompleted > 0) {
    insights.push({
      icon: <Brain className="h-4 w-4 text-garden-violet" />,
      text: `You completed ${reviewsCompleted} review${reviewsCompleted !== 1 ? "s" : ""} this week — spaced repetition is compounding your memory.`,
      tone: "positive",
    });
  }

  const unstudiedDomains = Object.keys(domainConfig).filter(
    (d) => !domains.find((dom) => dom.domain === d && dom.completed > 0),
  );
  if (unstudiedDomains.length > 0) {
    const d = domainConfig[unstudiedDomains[0]];
    if (d) {
      insights.push({
        icon: <Lightbulb className="h-4 w-4 text-garden-amber" />,
        text: `Try exploring ${d.label} — you haven't touched it this week. Variety strengthens your garden.`,
        tone: "tip",
      });
    }
  }

  if (insights.length < 2) {
    insights.push({
      icon: <CheckCircle2 className="h-4 w-4 text-garden-green" />,
      text: activeDays >= 5 ? "You showed up 5+ days — that kind of consistency compounds over months." : "Even small sessions add up. Try 15 minutes tomorrow.",
      tone: activeDays >= 5 ? "positive" : "neutral",
    });
  }

  const insightBg: Record<string, string> = {
    positive: "border-garden-green/20 bg-garden-green/5",
    neutral: "border-garden-border-subtle bg-garden-surface/50",
    tip: "border-garden-amber/20 bg-garden-amber/5",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={cn("space-y-6", className)}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div>
            <h1 className="font-serif text-2xl font-bold text-garden-text">Weekly Digest</h1>
            <p className="font-sans text-sm text-garden-text-muted mt-0.5">{dateRangeLabel}</p>
          </div>
          <div className="rounded-xl bg-garden-gold-soft border border-garden-gold/15 px-4 py-2">
            <p className="font-sans text-sm text-garden-gold">{getMotivation(activeDays, xpChangePercent)}</p>
          </div>
        </div>
      </motion.div>

      {/* Hero Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <HeroStat icon={<Zap className="h-4 w-4 text-garden-gold" />} label="XP Earned" value={totalXP} accentText="text-garden-gold" accentBg="bg-garden-gold/15" accentGlow="bg-garden-gold" trend={xpChangePercent} delay={1} />
        <HeroStat icon={<BookOpen className="h-4 w-4 text-garden-cyan" />} label="Lessons Done" value={lessonsCompleted} accentText="text-garden-cyan" accentBg="bg-garden-cyan/15" accentGlow="bg-garden-cyan" delay={2} />
        <HeroStat icon={<Brain className="h-4 w-4 text-garden-violet" />} label="Reviews Done" value={reviewsCompleted} accentText="text-garden-violet" accentBg="bg-garden-violet/15" accentGlow="bg-garden-violet" delay={3} />
        <HeroStat icon={<CalendarDays className="h-4 w-4 text-garden-green" />} label="Active Days" value={activeDays} displayValue={`${activeDays}/7`} accentText="text-garden-green" accentBg="bg-garden-green/15" accentGlow="bg-garden-green" delay={4} />
      </div>

      {/* Activity Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={cardBase}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-base font-semibold text-garden-text">7-Day Activity</h2>
          <span className="font-mono text-xs text-garden-text-muted">
            avg <span className="text-garden-gold">{Math.round(avgXPPerActiveDay)}</span> XP / active day
          </span>
        </div>
        <ActivityChart days={chartDays} averageXP={activeDays > 0 ? totalXP / 7 : 0} />
      </motion.div>

      {/* Domain Breakdown + Streak & Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Domain Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className={cardBase}
        >
          <h2 className="font-serif text-base font-semibold text-garden-text mb-4">Domains This Week</h2>

          {domains.length > 0 ? (
            <div className="space-y-4">
              {domains.map((d, i) => {
                const config = domainConfig[d.domain] ?? domainConfig.cs!;
                const pct = d.total > 0 ? (d.completed / d.total) * 100 : 0;
                return (
                  <motion.div
                    key={d.domain}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.06 }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={cn("font-sans text-sm font-medium", config.color)}>{config.label}</span>
                      <span className="font-mono text-xs text-garden-text-muted">{d.completed}/{d.total}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-garden-bg-deep overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                        className={cn("h-full rounded-full", config.bar)}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="h-8 w-8 text-garden-text-dim mb-2" />
              <p className="font-sans text-sm text-garden-text-muted">No lessons completed this week</p>
            </div>
          )}
        </motion.div>

        {/* Streak & Goal */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className={cardBase}
        >
          <h2 className="font-serif text-base font-semibold text-garden-text mb-4">Streak & Goals</h2>

          {/* Streak */}
          <div className="flex items-center gap-3 mb-5 pb-5 border-b border-garden-border-subtle">
            <motion.div
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-garden-amber/15"
            >
              <Flame className="h-5 w-5 text-garden-amber" />
            </motion.div>
            <div>
              <p className="font-mono text-2xl font-bold text-garden-amber">{currentStreak}<span className="text-sm font-normal ml-1">day streak</span></p>
              <p className="font-sans text-xs text-garden-text-muted">Keep it alive — log in tomorrow</p>
            </div>
          </div>

          {/* Weekly goal ring */}
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <ProgressRing percent={goalHitRate} />
              <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-garden-gold">
                {goalHitRate}%
              </span>
            </div>
            <div>
              <p className="font-sans text-sm text-garden-text">
                You met your daily goal{" "}
                <span className="font-mono font-semibold text-garden-gold">{goalDaysMet} of 7</span> days
              </p>
              <p className="font-sans text-xs text-garden-text-muted mt-0.5">
                Daily goal: <span className="font-mono text-garden-text">{dailyGoalXP} XP</span>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className={cardBase}
      >
        <h2 className="font-serif text-base font-semibold text-garden-text mb-4">Insights</h2>
        <div className="space-y-3">
          {insights.map((insight, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3.5",
                insightBg[insight.tone],
              )}
            >
              <div className="shrink-0 mt-0.5">{insight.icon}</div>
              <p className="font-sans text-sm text-garden-text leading-relaxed">{insight.text}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
