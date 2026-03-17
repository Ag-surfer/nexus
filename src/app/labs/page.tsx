import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { listLabTemplates } from "@/services/sandbox/templates";
import { detectRuntime } from "@/services/sandbox/orbstack";
import { LabCatalog } from "@/components/lab/lab-catalog";

export const metadata: Metadata = {
  title: "Lab Workshop — NEXUS",
  description: "Hands-on sandbox environments",
};

export default function LabsPage() {
  const templates = listLabTemplates();
  const runtime = detectRuntime();

  const domainOrder = ["cs", "infrastructure", "security", "ai-ml"];
  const sorted = [...templates].sort(
    (a, b) => domainOrder.indexOf(a.domain) - domainOrder.indexOf(b.domain) || a.difficulty - b.difficulty,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-garden-text">Labs</h1>
          <p className="text-sm text-garden-text-muted mt-1">
            Hands-on sandbox environments
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-garden-surface border border-garden-border-subtle">
          <span className={`h-2 w-2 rounded-full ${runtime !== "mock" ? "bg-garden-green animate-pulse" : "bg-garden-text-faint"}`} />
          <span className="font-mono text-xs text-garden-text-muted">
            {runtime === "orbstack" ? "OrbStack" : runtime === "docker" ? "Docker" : "Mock Mode"}
          </span>
        </div>
      </div>

      {templates.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <FlaskConical className="h-12 w-12 text-garden-green/40" />
          <h2 className="font-serif text-xl font-bold text-garden-text">
            Labs coming soon
          </h2>
          <p className="text-sm text-garden-text-muted max-w-sm">
            Hands-on lab templates are being cultivated. Check back soon.
          </p>
        </div>
      ) : (
        <LabCatalog templates={sorted} />
      )}
    </div>
  );
}
