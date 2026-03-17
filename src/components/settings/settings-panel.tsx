"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Save, RotateCcw, CheckCircle, XCircle, Wifi, FileText, BarChart3, FolderSync, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GoalSettings } from "./goal-settings";
import { ThemeToggle } from "./theme-toggle";

interface AgentInfo {
  name: string;
  role: string;
  status: "live" | "mock";
}

interface SettingsPanelProps {
  runtime: string;
  hasApiKey: boolean;
  version: string;
  agents: AgentInfo[];
  dailyGoalXp: number;
  streakFreezes: number;
  totalXp: number;
  className?: string;
}

function SectionCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle p-6",
        className,
      )}
    >
      <h2 className="font-serif text-base font-semibold text-garden-text mb-4">{title}</h2>
      {children}
    </motion.div>
  );
}

export function SettingsPanel({ runtime, hasApiKey: initialHasKey, version, agents, dailyGoalXp, streakFreezes, totalXp, className }: SettingsPanelProps) {
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("NEXUS_API_KEY") ?? "";
    return "";
  });
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [vaultSyncing, setVaultSyncing] = useState(false);
  const [vaultResult, setVaultResult] = useState<{ synced: number; created: number; status: string } | null>(null);

  const effectiveHasKey = initialHasKey || Boolean(apiKey.trim());

  function handleSaveKey() {
    if (typeof window !== "undefined") {
      localStorage.setItem("NEXUS_API_KEY", apiKey.trim());
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function handleReset() {
    if (!confirm("This will permanently delete all paths, lessons, XP, and progress. Are you sure?")) return;
    setResetting(true);
    try {
      await fetch("/api/reset", { method: "POST" });
      setResetDone(true);
      setTimeout(() => { setResetDone(false); setResetting(false); window.location.href = "/"; }, 1800);
    } catch {
      setResetting(false);
    }
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* API Configuration */}
      <SectionCard title="API Configuration">
        <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-garden-gold-soft blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Wifi className="h-3.5 w-3.5 text-garden-text-muted" />
            <span className="text-xs text-garden-text-muted">Anthropic API Key</span>
            <span className={cn(
              "ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
              effectiveHasKey
                ? "bg-garden-green/10 text-garden-green border border-garden-green/20"
                : "bg-garden-surface-raised text-garden-text-muted border border-garden-border-subtle",
            )}>
              {effectiveHasKey ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {effectiveHasKey ? "Connected" : "Mock Mode"}
            </span>
          </div>

          <div className="relative flex items-center gap-2">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className={cn(
                "flex-1 h-9 rounded-lg border border-garden-border bg-garden-bg px-3 text-sm font-mono",
                "text-garden-text placeholder:text-garden-text-faint",
                "focus:outline-none focus:border-garden-gold/40 focus:ring-1 focus:ring-garden-gold/20 transition-colors",
              )}
            />
            <button
              onClick={() => setShowKey((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-garden-border text-garden-text-muted hover:text-garden-text transition-colors"
              aria-label={showKey ? "Hide key" : "Show key"}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <p className="text-xs text-garden-text-muted leading-relaxed">
            Stored in localStorage — not sent to any server. The API routes also check{" "}
            <code className="font-mono text-garden-cyan">ANTHROPIC_API_KEY</code> from your environment.
          </p>

          <Button onClick={handleSaveKey} disabled={!apiKey.trim()} size="sm" className="gap-2">
            {saved ? <CheckCircle className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saved ? "Saved!" : "Save Key"}
          </Button>
        </div>
      </SectionCard>

      {/* Daily Goal & Streak Freeze */}
      <GoalSettings initialDailyGoalXp={dailyGoalXp} initialStreakFreezes={streakFreezes} totalXp={totalXp} />

      {/* Obsidian Vault Sync */}
      <SectionCard title="Obsidian Vault Sync">
        <p className="text-xs text-garden-text-muted mb-4">
          Sync your notes to a local Obsidian vault as .md files with YAML frontmatter. Set{" "}
          <code className="font-mono text-garden-cyan">OBSIDIAN_VAULT_PATH</code> in your .env file.
        </p>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            className="gap-2"
            disabled={vaultSyncing}
            onClick={async () => {
              setVaultSyncing(true);
              setVaultResult(null);
              try {
                const res = await fetch("/api/vault/sync", { method: "POST" });
                const data = await res.json();
                if (res.ok) setVaultResult(data);
                else setVaultResult({ synced: 0, created: 0, status: data.error ?? "Error" });
              } catch { setVaultResult({ synced: 0, created: 0, status: "Network error" }); }
              finally { setVaultSyncing(false); }
            }}
          >
            {vaultSyncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FolderSync className="h-3.5 w-3.5" />}
            {vaultSyncing ? "Syncing..." : "Sync to Vault"}
          </Button>
          {vaultResult && (
            <span className={cn(
              "text-xs font-medium",
              vaultResult.status === "success" ? "text-garden-green" : "text-garden-rose",
            )}>
              {vaultResult.status === "success"
                ? `${vaultResult.synced} notes synced (${vaultResult.created} new)`
                : vaultResult.status}
            </span>
          )}
        </div>
      </SectionCard>

      {/* Data Export */}
      <SectionCard title="Data Export">
        <p className="text-xs text-garden-text-muted mb-4">
          Download your data. Notes export as Markdown with YAML frontmatter. Progress exports as JSON.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => window.open("/api/export/notes", "_blank")}
          >
            <FileText className="h-3.5 w-3.5" />
            Export Notes (.md)
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => window.open("/api/export/progress", "_blank")}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Export Progress (.json)
          </Button>
        </div>
      </SectionCard>

      {/* Appearance */}
      <SectionCard title="Appearance">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-garden-text">Theme</p>
              <p className="text-xs text-garden-text-muted mt-0.5">Switch between warm modes</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </SectionCard>

      {/* About */}
      <SectionCard title="About">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-garden-text-muted uppercase tracking-wider">Version</span>
            <span className="font-mono text-xs text-garden-text">{version}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-garden-text-muted uppercase tracking-wider">Runtime</span>
            <span className={cn(
              "font-mono text-xs",
              runtime === "OrbStack" ? "text-garden-cyan" : runtime === "Docker" ? "text-garden-violet" : "text-garden-text-muted",
            )}>{runtime}</span>
          </div>

          <div className="pt-2 border-t border-garden-border-subtle space-y-2">
            {agents.map((agent, i) => (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-garden-text">{agent.name}</span>
                  <span className="text-xs text-garden-text-muted">{agent.role}</span>
                </div>
                <span className={cn(
                  "text-xs font-mono",
                  agent.status === "live" ? "text-garden-green" : "text-garden-text-muted",
                )}>
                  {agent.status}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-rose/15 p-6"
      >
        <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-garden-rose/5 blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <h2 className="font-serif text-base font-semibold text-garden-rose mb-1">Danger Zone</h2>
          <p className="text-xs text-garden-text-muted mb-4 leading-relaxed">
            This permanently deletes all learning paths, lessons, XP, streaks, achievements, and notes. This action cannot be undone.
          </p>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleReset}
            disabled={resetting}
            className="gap-2"
          >
            <RotateCcw className={cn("h-3.5 w-3.5", resetting && "animate-spin")} />
            {resetDone ? "Reset complete — redirecting..." : resetting ? "Resetting..." : "Reset All Data"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
