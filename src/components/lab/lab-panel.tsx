"use client";

import { motion } from "framer-motion";
import { FlaskConical, Loader2, Play, Sparkles, Server } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLab } from "./use-lab";
import { LabTerminal } from "./lab-terminal";
import { PtyTerminal } from "./pty-terminal";
import { LabObjectives } from "./lab-objectives";
import { LabResults } from "./lab-results";
import { LabFileBrowser } from "./lab-file-browser";
import { LabFileViewer } from "./lab-file-viewer";
import { LabResources } from "./lab-resources";
import { SessionHeartbeat } from "./session-heartbeat";
import { PortAccess } from "./port-access";

interface LabPanelProps {
  lessonId: string;
  templateId: string | null;
  readme: string | null;
  onComplete: (score: number) => void;
}

export function LabPanel({ lessonId, templateId, onComplete }: LabPanelProps) {
  const lab = useLab(lessonId, templateId);

  if (!templateId) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <FlaskConical className="h-8 w-8 text-garden-green/30" />
        <p className="text-sm text-garden-text-muted">No lab template assigned to this lesson.</p>
      </div>
    );
  }

  // Idle / error — launch screen
  if (lab.phase === "idle" || lab.phase === "error") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex flex-col items-center gap-5 py-10 text-center rounded-2xl",
          "bg-garden-surface/50 border border-garden-border-subtle border-dashed",
        )}
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-20 w-20 items-center justify-center rounded-2xl bg-garden-green-soft"
        >
          <FlaskConical className="h-10 w-10 text-garden-green" />
        </motion.div>

        <div>
          <h3 className="font-serif text-lg font-bold text-garden-text">Hands-on Lab</h3>
          <p className="text-sm text-garden-text-muted mt-1 max-w-sm mx-auto">
            Launch a real sandbox environment powered by OrbStack.
            Complete objectives, run real tools, build real things.
          </p>
        </div>

        <div className="flex items-center gap-3 text-garden-text-faint">
          <div className="flex items-center gap-1">
            <Server className="h-3 w-3" />
            <span className="font-mono text-xs">Isolated container</span>
          </div>
          <span>·</span>
          <div className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            <span className="font-mono text-xs">Real validation</span>
          </div>
        </div>

        {lab.error && <p className="text-xs text-garden-rose">{lab.error}</p>}

        <button
          onClick={lab.launchLab}
          className={cn(
            "flex items-center gap-2 rounded-xl px-7 py-3",
            "bg-garden-green text-white text-sm font-medium",
            "hover:opacity-90 transition-opacity",
            "shadow-lg shadow-garden-green/20",
          )}
        >
          <Play className="h-4 w-4" />
          Launch Lab
        </button>
      </motion.div>
    );
  }

  // Creating — loading spinner
  if (lab.phase === "creating") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-4 py-16"
      >
        <div className="relative">
          <Loader2 className="h-8 w-8 text-garden-green animate-spin" />
          <div className="absolute inset-0 h-8 w-8 rounded-full border-2 border-garden-green/20" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-garden-text">Spinning up your environment...</p>
          <p className="text-xs text-garden-text-muted mt-1">Provisioning container and copying seed files</p>
        </div>
      </motion.div>
    );
  }

  // Completed — results screen
  if (lab.phase === "completed" && lab.validation) {
    return (
      <LabResults
        validation={lab.validation}
        elapsed={lab.elapsed}
        onContinue={() => onComplete(lab.validation!.score)}
        onRetry={lab.destroyLab}
      />
    );
  }

  // Running / validating — the full lab workspace
  const hasPortMappings = Object.keys(lab.portMappings).length > 0;

  return (
    <div className="space-y-3">
      {/* Invisible heartbeat — keeps the session alive while user is on the page */}
      {lab.sessionId && <SessionHeartbeat sessionId={lab.sessionId} />}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3">
        <LabObjectives
          objectives={lab.objectives}
          validation={lab.validation}
          elapsed={lab.elapsed}
          isValidating={lab.phase === "validating"}
          onValidate={lab.validateWork}
          onDestroy={lab.destroyLab}
        />
        <LabResources
          resources={lab.resources}
          containerId={lab.containerId}
          elapsed={lab.elapsed}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-3">
        <div className="space-y-3">
          <LabFileBrowser
            files={lab.files}
            currentPath={lab.currentPath}
            onNavigate={(path) => lab.refreshFiles(path)}
            onViewFile={lab.viewFile}
            onRefresh={() => lab.refreshFiles()}
          />
        </div>

        <div className="space-y-3">
          {lab.fileContent && (
            <LabFileViewer
              path={lab.fileContent.path}
              content={lab.fileContent.content}
              onClose={() => lab.setFileContent(null)}
            />
          )}

          {/* Use real PTY terminal when containerId is not mock */}
          {lab.containerId && !lab.containerId.startsWith("mock-") ? (
            <PtyTerminal
              containerId={lab.containerId}
              className="min-h-[350px]"
            />
          ) : (
            <LabTerminal
              lines={lab.terminal}
              onCommand={lab.runCommand}
              disabled={lab.phase === "validating"}
            />
          )}

          {/* Port access panel — only shown when the container exposes ports */}
          {hasPortMappings && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl p-3 bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle"
            >
              <p className="font-mono text-[10px] text-garden-text-muted uppercase tracking-wider mb-2">
                Exposed Ports
              </p>
              <PortAccess portMappings={lab.portMappings} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
