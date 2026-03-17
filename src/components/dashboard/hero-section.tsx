"use client";

import { motion, animate } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { TextReveal } from "@/lib/animations";
import { GardenSpirit } from "./garden-spirit";
import { BookOpen, Terminal, Clock, Target, Shield } from "lucide-react";

interface HeroSectionProps {
  level: number;
  title: string;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
  currentStreak: number;
  longestStreak: number;
  totalLessons: number;
  totalLabs: number;
  totalHours: number;
  dailyGoalXp?: number;
  todayXp?: number;
  streakFreezes?: number;
  className?: string;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Burning the midnight oil";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function useAnimatedValue(target: number, delay = 400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    const timeout = setTimeout(() => {
      const controls = animate(0, target, {
        duration: 1.4,
        ease: [0.25, 0.46, 0.45, 0.94],
        onUpdate: (v) => setValue(Math.round(v)),
      });
      return () => controls.stop();
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, delay]);
  return value;
}

function XPRing({
  progress,
  level,
  currentXP,
  nextLevelXP,
}: {
  progress: number;
  level: number;
  currentXP: number;
  nextLevelXP: number;
}) {
  const size = 148;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringId = "xp-ring-grad";
  const animatedXP = useAnimatedValue(currentXP, 500);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={ringId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--color-garden-green)" />
              <stop offset="100%" stopColor="var(--color-garden-gold)" />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-garden-bg-deep)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${ringId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: circumference - (circumference * progress) / 100,
            }}
            transition={{
              duration: 1.6,
              delay: 0.4,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            style={{ filter: "drop-shadow(0 0 8px var(--color-garden-gold-glow))" }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
          <span className="font-mono text-4xl font-bold text-garden-text tabular-nums leading-none">
            {level}
          </span>
          <span className="font-sans text-[10px] uppercase tracking-widest text-garden-text-muted mt-1">
            Level
          </span>
        </div>
      </div>
      <div className="text-center">
        <span className="font-mono text-sm font-semibold text-garden-gold tabular-nums">
          {animatedXP.toLocaleString()}
        </span>
        <span className="font-mono text-sm text-garden-text-muted">
          {" "}/ {nextLevelXP.toLocaleString()} XP
        </span>
      </div>
    </div>
  );
}

function FlameIcon({ active }: { active: boolean }) {
  return (
    <motion.svg
      width="22"
      height="28"
      viewBox="0 0 36 44"
      fill="none"
      animate={active ? { scale: [1, 1.1, 1] } : undefined}
      transition={active ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : undefined}
    >
      <defs>
        <linearGradient id="hero-flame" x1="18" y1="44" x2="18" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#D4A843" : "#5A6B5E"} />
          <stop offset="60%" stopColor={active ? "#E8B84A" : "#5A6B5E"} />
          <stop offset="100%" stopColor={active ? "#FF6B35" : "#5A6B5E"} />
        </linearGradient>
      </defs>
      <path
        d="M18 4C18 4 6 18 6 28C6 35 11 40 18 40C25 40 30 35 30 28C30 18 18 4 18 4Z"
        fill="url(#hero-flame)"
        fillOpacity={active ? 0.9 : 0.3}
      />
      {active && (
        <path
          d="M18 16C18 16 12 24 12 30C12 34 14.5 36 18 36C21.5 36 24 34 24 30C24 24 18 16 18 16Z"
          fill="#FFD700"
          fillOpacity="0.65"
        />
      )}
    </motion.svg>
  );
}

export default function HeroSection({
  level,
  title,
  currentXP,
  nextLevelXP,
  progress,
  currentStreak,
  longestStreak,
  totalLessons,
  totalLabs,
  totalHours,
  dailyGoalXp = 50,
  todayXp = 0,
  streakFreezes = 0,
  className,
}: HeroSectionProps) {
  const isActive = currentStreak > 0;
  const isHot = currentStreak >= 7;
  const animatedStreak = useAnimatedValue(currentStreak, 600);
  const animatedLessons = useAnimatedValue(totalLessons, 700);
  const animatedLabs = useAnimatedValue(totalLabs, 800);
  const animatedHours = useAnimatedValue(totalHours, 900);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "border border-garden-border-subtle",
        "card-elevated",
        className
      )}
      style={{
        background: "linear-gradient(135deg, var(--color-garden-surface) 0%, var(--color-garden-surface) 60%, rgba(212,168,67,0.06) 100%)",
      }}
    >
      {/* Ambient glow orbs */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-garden-gold/8 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-garden-green/6 blur-3xl pointer-events-none" />

      <div className="relative z-10 p-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-8 items-center">
        {/* Left: Greeting + streak */}
        <div className="flex flex-col gap-5">
          <div>
            <p className="font-sans text-xs uppercase tracking-widest text-garden-text-muted mb-1">
              {greeting()},
            </p>
            <h1 className="font-serif text-2xl font-bold text-garden-text leading-tight">
              <TextReveal text="Ready to grow?" delay={0.2} />
            </h1>
            <p className="font-sans text-sm text-garden-text-muted mt-1">
              Level {level} &middot;{" "}
              <span className="text-shimmer">{title}</span>
            </p>
          </div>

          {/* Streak block */}
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3",
              "border",
              isHot
                ? "bg-garden-gold/8 border-garden-gold/20"
                : "bg-garden-surface-hover border-garden-border-subtle"
            )}
          >
            <FlameIcon active={isActive} />
            <div>
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-2xl font-bold text-garden-text tabular-nums">
                  {animatedStreak}
                </span>
                <span className="font-sans text-sm text-garden-text-muted">day streak</span>
              </div>
              <p className="font-mono text-xs text-garden-text-muted">
                Best: {longestStreak} days
              </p>
            </div>
            {isHot && (
              <span className="ml-auto font-sans text-[10px] uppercase tracking-widest text-garden-gold bg-garden-gold/10 px-2 py-0.5 rounded-full">
                On Fire
              </span>
            )}
          </div>

          {/* Daily goal + streak freeze row */}
          <div className="flex items-center gap-3">
            <div className={cn(
              "flex-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 border",
              todayXp >= dailyGoalXp
                ? "bg-garden-green/8 border-garden-green/20"
                : "bg-garden-surface-hover border-garden-border-subtle",
            )}>
              <Target className={cn("h-4 w-4 shrink-0", todayXp >= dailyGoalXp ? "text-garden-green" : "text-garden-text-muted")} />
              <div className="flex-1 min-w-0">
                <div className="h-1.5 w-full rounded-full bg-garden-bg overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (todayXp / dailyGoalXp) * 100)}%` }}
                    transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
                    className={cn("h-full rounded-full", todayXp >= dailyGoalXp ? "bg-garden-green" : "bg-garden-gold/60")}
                  />
                </div>
                <p className="font-mono text-[10px] text-garden-text-faint mt-0.5">
                  {todayXp}/{dailyGoalXp} XP today
                </p>
              </div>
            </div>

            {streakFreezes > 0 && (
              <div className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 border border-garden-cyan/20 bg-garden-cyan/5">
                <Shield className="h-3.5 w-3.5 text-garden-cyan" />
                <span className="font-mono text-xs font-bold text-garden-cyan">{streakFreezes}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Garden Spirit + XP ring */}
        <div className="flex flex-col items-center gap-2">
          <div className="w-32 h-32 md:w-36 md:h-36">
            <GardenSpirit level={level} currentStreak={currentStreak} />
          </div>
          <XPRing
            progress={progress}
            level={level}
            currentXP={currentXP}
            nextLevelXP={nextLevelXP}
          />
        </div>

        {/* Right: Quick stats */}
        <div className="flex flex-col gap-3">
          <p className="font-sans text-xs uppercase tracking-widest text-garden-text-muted">
            All Time
          </p>

          {[
            {
              icon: BookOpen,
              label: "Lessons",
              value: animatedLessons,
              color: "text-garden-cyan",
              bg: "bg-garden-cyan/10",
            },
            {
              icon: Terminal,
              label: "Labs",
              value: animatedLabs,
              color: "text-garden-violet",
              bg: "bg-garden-violet/10",
            },
            {
              icon: Clock,
              label: "Hours",
              value: animatedHours,
              color: "text-garden-green",
              bg: "bg-garden-green/10",
            },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="flex items-center gap-3">
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", bg)}>
                <Icon className={cn("h-3.5 w-3.5", color)} />
              </div>
              <div className="flex-1">
                <span className="font-mono text-lg font-bold text-garden-text tabular-nums">
                  {value}
                </span>
                <span className="font-sans text-xs text-garden-text-muted ml-1.5">{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
