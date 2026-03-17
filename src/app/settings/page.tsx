import type { Metadata } from "next";
import { getProgress } from "@/services/db/queries/progress";
import { SettingsPanel } from "@/components/settings/settings-panel";

export const metadata: Metadata = {
  title: "Settings — NEXUS",
  description: "Configure your environment",
};

function detectRuntime(): string {
  if (process.env.ORBSTACK_HOSTNAME) return "OrbStack";
  if (process.env.DOCKER_HOST) return "Docker";
  return "Mock";
}

export default function SettingsPage() {
  const runtime = detectRuntime();
  const hasApiKey = Boolean(process.env.ANTHROPIC_API_KEY);
  const progress = getProgress();

  const agents: { name: string; role: string; status: "live" | "mock" }[] = [
    { name: "ATLAS", role: "Curriculum Architect", status: hasApiKey ? "live" : "mock" },
    { name: "SOCRATES", role: "AI Tutor", status: hasApiKey ? "live" : "mock" },
    { name: "MINERVA", role: "Assessment Engine", status: hasApiKey ? "live" : "mock" },
    { name: "LEONARDO", role: "Research & Viz", status: hasApiKey ? "live" : "mock" },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-serif text-2xl font-bold text-garden-text">Settings</h1>
        <p className="text-sm text-garden-text-muted mt-1">Configure your learning environment</p>
      </div>

      <SettingsPanel
        runtime={runtime}
        hasApiKey={hasApiKey}
        version="1.0.0"
        agents={agents}
        dailyGoalXp={progress.dailyGoalXp}
        streakFreezes={progress.streakFreezes}
        totalXp={progress.totalXp}
      />
    </div>
  );
}
