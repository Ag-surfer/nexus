"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Sprout, FlaskConical, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface QuickActionsProps {
  firstPathId: string | null;
  dueCount?: number;
  className?: string;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

function openStartPath() {
  document.dispatchEvent(new CustomEvent("open-start-path-dialog"));
  document.dispatchEvent(new CustomEvent("open-command-palette"));
}

interface ActionItem {
  href?: string;
  onClick?: () => void;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  hoverBorder: string;
  focusRing: string;
  title: string;
  subtitle: string | ((dueCount: number) => string);
  hoverText: string;
}

function buildActions(firstPathId: string | null): ActionItem[] {
  return [
    {
      href: firstPathId ? `/learn/${firstPathId}` : "/learn",
      icon: BookOpen,
      iconBg: "bg-garden-gold-soft",
      iconColor: "text-garden-gold",
      hoverBorder: "hover:border-garden-gold/25",
      focusRing: "focus:ring-garden-gold/40",
      title: "Continue Learning",
      subtitle: "Pick up where you left off",
      hoverText: "group-hover:text-garden-gold",
    },
    {
      onClick: openStartPath,
      icon: Sprout,
      iconBg: "bg-garden-green/10",
      iconColor: "text-garden-green",
      hoverBorder: "hover:border-garden-green/25",
      focusRing: "focus:ring-garden-green/40",
      title: "Start New Path",
      subtitle: "Plant a seed with ATLAS",
      hoverText: "group-hover:text-garden-green",
    },
    {
      href: "/labs",
      icon: FlaskConical,
      iconBg: "bg-garden-cyan/10",
      iconColor: "text-garden-cyan",
      hoverBorder: "hover:border-garden-cyan/25",
      focusRing: "focus:ring-garden-cyan/40",
      title: "Browse Labs",
      subtitle: "Hands-on sandbox environments",
      hoverText: "group-hover:text-garden-cyan",
    },
    {
      href: "/review",
      icon: RotateCcw,
      iconBg: "bg-garden-violet/10",
      iconColor: "text-garden-violet",
      hoverBorder: "hover:border-garden-violet/25",
      focusRing: "focus:ring-garden-violet/40",
      title: "Review Items",
      subtitle: (dueCount: number) =>
        dueCount > 0 ? `${dueCount} cards due` : "All caught up",
      hoverText: "group-hover:text-garden-violet",
    },
  ];
}

function ActionCard({
  action,
  dueCount,
}: {
  action: ActionItem;
  dueCount: number;
}) {
  const subtitle =
    typeof action.subtitle === "function"
      ? action.subtitle(dueCount)
      : action.subtitle;

  const Icon = action.icon;

  const content = (
    <>
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
          action.iconBg,
        )}
      >
        <Icon className={cn("h-4 w-4", action.iconColor)} />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            "font-sans text-sm font-medium text-garden-text transition-colors duration-200",
            action.hoverText,
          )}
        >
          {action.title}
        </p>
        <p className="font-sans text-xs text-garden-text-muted">{subtitle}</p>
      </div>
    </>
  );

  const sharedClasses = cn(
    "flex items-center gap-3 rounded-2xl p-4",
    "bg-garden-surface/75 backdrop-blur-md",
    "border border-garden-border-subtle",
    action.hoverBorder,
    "transition-colors duration-200",
    "focus:outline-none focus:ring-2",
    action.focusRing,
    "group",
  );

  if (action.onClick) {
    return (
      <button
        onClick={action.onClick}
        className={cn(sharedClasses, "w-full text-left")}
      >
        {content}
      </button>
    );
  }

  return (
    <Link href={action.href!} className={sharedClasses}>
      {content}
    </Link>
  );
}

export function QuickActions({ firstPathId, dueCount = 0, className }: QuickActionsProps) {
  const actions = buildActions(firstPathId);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3", className)}
    >
      {actions.map((action) => (
        <motion.div key={action.title} variants={cardVariants} whileHover={{ y: -2 }}>
          <ActionCard action={action} dueCount={dueCount} />
        </motion.div>
      ))}
    </motion.div>
  );
}
