"use client";

import { motion } from "framer-motion";
import { Cpu, HardDrive, Activity, Server } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContainerResources } from "./use-lab";

interface LabResourcesProps {
  resources: ContainerResources | null;
  containerId: string | null;
  elapsed: number;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const runtimeLabel: Record<string, { label: string; color: string }> = {
  orbstack: { label: "OrbStack", color: "text-garden-cyan" },
  docker: { label: "Docker", color: "text-garden-violet" },
  mock: { label: "Mock", color: "text-garden-text-muted" },
};

export function LabResources({ resources, containerId, elapsed }: LabResourcesProps) {
  const rt = runtimeLabel[resources?.runtime ?? "mock"] ?? runtimeLabel.mock;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={cn(
        "rounded-2xl p-3",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <Server className="h-3.5 w-3.5 text-garden-green" />
        <span className="font-mono text-xs text-garden-text-muted">Container</span>
        <span className={cn("font-mono text-[10px] ml-auto", rt.color)}>{rt.label}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {/* Status */}
        <div className="flex items-center gap-1.5">
          <div className={cn(
            "h-2 w-2 rounded-full",
            resources?.status === "running" ? "bg-garden-green animate-pulse" : "bg-garden-text-faint",
          )} />
          <span className="font-mono text-[11px] text-garden-text">
            {resources?.status ?? "—"}
          </span>
        </div>

        {/* Uptime */}
        <div className="flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-garden-text-faint" />
          <span className="font-mono text-[11px] text-garden-text">{formatTime(elapsed)}</span>
        </div>

        {/* CPU */}
        <div className="flex items-center gap-1.5">
          <Cpu className="h-3 w-3 text-garden-text-faint" />
          <span className="font-mono text-[11px] text-garden-text">{resources?.cpu ?? "—"}</span>
        </div>

        {/* Memory */}
        <div className="flex items-center gap-1.5">
          <HardDrive className="h-3 w-3 text-garden-text-faint" />
          <span className="font-mono text-[11px] text-garden-text">
            {resources?.memory ?? "—"}{resources?.memLimit && resources.memLimit !== "—" ? ` / ${resources.memLimit}` : ""}
          </span>
        </div>
      </div>

      {containerId && (
        <div className="mt-2 pt-2 border-t border-garden-border-subtle">
          <span className="font-mono text-[10px] text-garden-text-faint truncate block">
            {containerId}
          </span>
        </div>
      )}
    </motion.div>
  );
}
