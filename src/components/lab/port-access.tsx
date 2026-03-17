"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PortAccessProps {
  portMappings: Record<string, number>;
  className?: string;
}

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const pillVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 22 } },
};

export function PortAccess({ portMappings, className }: PortAccessProps) {
  const entries = Object.entries(portMappings);

  if (entries.length === 0) {
    return (
      <p className={cn("font-mono text-xs text-garden-text-faint", className)}>
        No exposed ports
      </p>
    );
  }

  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className={cn("flex flex-wrap gap-2", className)}
    >
      {entries.map(([containerPort, hostPort]) => (
        <motion.a
          key={containerPort}
          variants={pillVariants}
          href={`http://localhost:${hostPort}`}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5",
            "bg-garden-cyan/10 border border-garden-cyan/20",
            "text-garden-cyan font-mono text-xs",
            "hover:bg-garden-cyan/15 hover:border-garden-cyan/35 transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-garden-cyan/40",
          )}
        >
          <span>{containerPort}</span>
          <span className="text-garden-text-faint">→</span>
          <span>:{hostPort}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
        </motion.a>
      ))}
    </motion.div>
  );
}
