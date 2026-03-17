"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { NotificationCenter } from "./notification-center";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Welcome back", subtitle: "Your garden is growing" },
  "/learn": { title: "Learning Paths", subtitle: "Choose your next adventure" },
  "/labs": { title: "Lab Workshop", subtitle: "Build real things" },
  "/progress": { title: "Your Journey", subtitle: "Every step counts" },
  "/achievements": { title: "Trophy Garden", subtitle: "Celebrate your milestones" },
  "/review": { title: "Spaced Review", subtitle: "Strengthen your roots" },
  "/notes": { title: "Knowledge Vault", subtitle: "Your growing second brain" },
  "/digest": { title: "Weekly Digest", subtitle: "Your learning in review" },
  "/challenge": { title: "Challenge Mode", subtitle: "Test your speed" },
  "/skills": { title: "Skill Map", subtitle: "See how it all connects" },
  "/grokpedia": { title: "Grokpedia", subtitle: "Your knowledge cosmos" },
};

export function Topbar() {
  const pathname = usePathname();
  const base = "/" + (pathname.split("/")[1] ?? "");
  const page = PAGE_TITLES[base] ?? PAGE_TITLES["/"]!;

  const hour = new Date().getHours();
  const greeting = base === "/"
    ? (hour < 12 ? "Good morning, Learner" : hour < 18 ? "Good afternoon, Learner" : "Good evening, Learner")
    : page.title;

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="flex items-center justify-between px-6 py-4 border-b border-garden-border-subtle"
    >
      <div>
        <h1 className="font-serif text-xl font-bold text-garden-text">
          {greeting}
        </h1>
        <p className="text-sm text-garden-text-muted">
          {page.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => document.dispatchEvent(new Event("open-command-palette"))}
          className="flex items-center gap-2 rounded-lg bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle hover:border-garden-gold/25 px-3 py-1.5 text-sm text-garden-text-muted transition-colors"
        >
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-garden-border bg-garden-bg-deep px-1.5 py-0.5 text-[10px] font-mono text-garden-text-faint">
            <span className="text-xs">&#8984;</span>K
          </kbd>
        </button>

        <NotificationCenter />
      </div>
    </motion.header>
  );
}
