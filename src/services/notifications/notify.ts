/**
 * High-level notification helpers for NEXUS.
 * Each function formats and persists a notification with the correct type,
 * icon, message, and optional navigation href.
 *
 * NO AI calls. Pure deterministic service functions.
 */

import { createNotification } from "@/services/db/queries/notifications";

export function notifyAchievementUnlocked(title: string, rarity: string): void {
  createNotification({
    type: "achievement",
    title: "Achievement Unlocked",
    message: `You earned ${title} (${rarity})`,
    icon: "trophy",
    href: "/achievements",
  });
}

export function notifyQuestBonusClaimed(xp: number): void {
  createNotification({
    type: "quest",
    title: "Quest Bonus Claimed",
    message: `You claimed ${xp} bonus XP for completing all daily quests!`,
    icon: "star",
    href: "/progress",
  });
}

export function notifyLevelUp(newLevel: number, title: string): void {
  createNotification({
    type: "level_up",
    title: "Level Up!",
    message: `You reached Level ${newLevel} — ${title}!`,
    icon: "trending-up",
    href: "/progress",
  });
}

export function notifyReviewsDue(count: number): void {
  createNotification({
    type: "review",
    title: "Reviews Due",
    message: `${count} review card${count === 1 ? "" : "s"} are waiting for you`,
    icon: "rotate-ccw",
    href: "/review",
  });
}

export function notifyLabExpiring(labTitle: string, minutesLeft: number): void {
  createNotification({
    type: "lab",
    title: "Lab Expiring Soon",
    message: `"${labTitle}" expires in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}`,
    icon: "timer",
    href: "/labs",
  });
}

export function notifyStreakMilestone(days: number): void {
  createNotification({
    type: "streak",
    title: "Streak Milestone",
    message: `You've maintained a ${days}-day learning streak — keep it up!`,
    icon: "flame",
    href: "/progress",
  });
}

export function notifyStreakFrozen(): void {
  createNotification({
    type: "streak",
    title: "Streak Freeze Used",
    message: "A streak freeze protected your streak today. Stay active to keep it alive!",
    icon: "snowflake",
    href: "/progress",
  });
}
