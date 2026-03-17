"use client";

import { motion } from "framer-motion";
import { Compass, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOMAIN_COLORS } from "@/lib/constants";

const DOMAIN_SUGGESTIONS: Record<string, { title: string; hint: string }> = {
  cs: { title: "Computer Science", hint: "Algorithms, data structures, Rust, Python" },
  infrastructure: { title: "Infrastructure", hint: "Docker, Kubernetes, Terraform, CI/CD" },
  security: { title: "Security", hint: "Pentesting, cryptography, threat modeling" },
  "ai-ml": { title: "AI / ML", hint: "Neural networks, NLP, computer vision" },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

function openStartPath() {
  document.dispatchEvent(new CustomEvent("open-start-path-dialog"));
}

export function DomainDiscovery({ domains }: { domains: string[] }) {
  if (domains.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Compass className="h-4 w-4 text-garden-text-muted" />
        <h2 className="font-serif text-lg font-semibold text-garden-text">
          Explore New Domains
        </h2>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {domains.map((domain) => {
          const info = DOMAIN_SUGGESTIONS[domain];
          const colors = DOMAIN_COLORS[domain as keyof typeof DOMAIN_COLORS];
          if (!info || !colors) return null;

          return (
            <motion.button
              key={domain}
              variants={cardVariants}
              whileHover={{ y: -2 }}
              type="button"
              onClick={openStartPath}
              className={cn(
                "flex items-center gap-3 rounded-2xl p-4 text-left",
                "bg-garden-surface/50 backdrop-blur-md",
                "border border-dashed border-garden-border-subtle",
                "hover:border-garden-gold/25 transition-all duration-200",
                "group",
              )}
            >
              <div className="text-2xl shrink-0">{colors.emoji}</div>
              <div className="min-w-0">
                <p className="font-sans text-sm font-medium text-garden-text group-hover:text-garden-gold transition-colors">
                  {info.title}
                </p>
                <p className="font-sans text-xs text-garden-text-faint mt-0.5 truncate">
                  {info.hint}
                </p>
              </div>
              <Sparkles className="h-3.5 w-3.5 text-garden-text-faint shrink-0 group-hover:text-garden-gold transition-colors" />
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
