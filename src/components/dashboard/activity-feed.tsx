"use client";

import { motion } from "framer-motion";
import { Bot, BookOpen, Brain, Palette, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface ActivityData {
  id: number;
  agent: string;
  action: string;
  details: string;
  createdAt: string;
}

interface ActivityFeedProps {
  activities: ActivityData[];
  className?: string;
}

const agentConfig: Record<string, { icon: LucideIcon; color: string }> = {
  atlas: { icon: BookOpen, color: "text-garden-cyan" },
  socrates: { icon: Brain, color: "text-garden-violet" },
  minerva: { icon: Bot, color: "text-garden-gold" },
  leonardo: { icon: Palette, color: "text-garden-green" },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
};

export function ActivityFeed({ activities, className }: ActivityFeedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45 }}
      className={cn(
        "rounded-2xl bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle p-5",
        className
      )}
    >
      <h2 className="font-serif text-base font-semibold text-garden-text mb-4">
        Recent Activity
      </h2>

      {activities.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <Leaf className="h-8 w-8 text-garden-gold/40" />
          <p className="text-sm text-garden-text-muted">
            Your garden is quiet. Activity will appear here as you learn.
          </p>
        </div>
      ) : (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="space-y-1 max-h-[320px] overflow-y-auto"
        >
          {activities.map((activity) => {
            const config =
              agentConfig[activity.agent.toLowerCase()] ??
              { icon: Bot, color: "text-garden-text-muted" };
            const Icon = config.icon;

            let detailText = activity.details;
            try {
              const parsed = JSON.parse(activity.details);
              if (typeof parsed === "object" && parsed !== null) {
                detailText =
                  parsed.activityMessage ??
                  parsed.message ??
                  parsed.topic ??
                  parsed.path ??
                  activity.action;
              }
            } catch {
              // details is plain text, use as-is
            }

            return (
              <motion.li
                key={activity.id}
                variants={itemVariants}
                className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-garden-surface-hover transition-colors"
              >
                <Icon className={cn("h-4 w-4 mt-0.5 shrink-0", config.color)} />
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-sm text-garden-text">
                    <span className="font-medium">{activity.agent}</span>{" "}
                    {activity.action}
                  </p>
                  <p className="font-sans text-xs text-garden-text-muted truncate">
                    {detailText}
                  </p>
                </div>
                <span className="font-mono text-xs text-garden-text-faint shrink-0">
                  {timeAgo(activity.createdAt)}
                </span>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </motion.div>
  );
}
