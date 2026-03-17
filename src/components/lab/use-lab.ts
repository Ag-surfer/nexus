"use client";

import { useState, useCallback, useRef, useEffect } from "react";

export interface LabObjective {
  id: string;
  description: string;
  xp: number;
  hint: string;
}

export interface ObjectiveResult {
  id: string;
  description: string;
  passed: boolean;
  xp: number;
}

export interface ValidationResult {
  objectives: ObjectiveResult[];
  passed: number;
  total: number;
  score: number;
  totalXpEarned: number;
}

export interface TerminalLine {
  type: "input" | "output" | "error" | "system";
  content: string;
  timestamp?: number;
}

export interface FileEntry {
  name: string;
  isDir: boolean;
  size: string;
}

export interface ContainerResources {
  cpu: string;
  memory: string;
  memLimit: string;
  status: string;
  runtime: string;
}

export type LabPhase = "idle" | "creating" | "running" | "validating" | "completed" | "error";

export function useLab(lessonId: string, templateId: string | null) {
  const [phase, setPhase] = useState<LabPhase>("idle");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [containerId, setContainerId] = useState<string | null>(null);
  const [portMappings, setPortMappings] = useState<Record<string, number>>({});
  const [templateName, setTemplateName] = useState<string>("");
  const [objectives, setObjectives] = useState<LabObjective[]>([]);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [terminal, setTerminal] = useState<TerminalLine[]>([]);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [currentPath, setCurrentPath] = useState("/home/learner");
  const [fileContent, setFileContent] = useState<{ path: string; content: string } | null>(null);
  const [resources, setResources] = useState<ContainerResources | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer
  useEffect(() => {
    if (phase === "running") {
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  // Resource polling every 10s
  useEffect(() => {
    if (phase === "running" && containerId) {
      const poll = async () => {
        try {
          const res = await fetch("/api/sandbox/resources", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ containerId }),
          });
          if (res.ok) setResources(await res.json());
        } catch { /* ignore */ }
      };
      poll();
      pollRef.current = setInterval(poll, 10000);
    } else if (pollRef.current) {
      clearInterval(pollRef.current);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [phase, containerId]);

  const addTerminalLine = useCallback((type: TerminalLine["type"], content: string) => {
    setTerminal((prev) => [...prev, { type, content, timestamp: Date.now() }]);
  }, []);

  const refreshFiles = useCallback(async (path?: string) => {
    if (!containerId) return;
    const p = path ?? currentPath;
    try {
      const res = await fetch("/api/sandbox/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId, path: p, action: "list" }),
      });
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files);
        setCurrentPath(p);
      }
    } catch { /* ignore */ }
  }, [containerId, currentPath]);

  const viewFile = useCallback(async (filePath: string) => {
    if (!containerId) return;
    try {
      const res = await fetch("/api/sandbox/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId, path: filePath, action: "read" }),
      });
      if (res.ok) {
        const data = await res.json();
        setFileContent({ path: filePath, content: data.content ?? "" });
      }
    } catch { /* ignore */ }
  }, [containerId]);

  const launchLab = useCallback(async () => {
    if (!templateId) return;
    setPhase("creating");
    setError(null);
    setTerminal([{ type: "system", content: "Spinning up lab environment...", timestamp: Date.now() }]);

    try {
      const res = await fetch("/api/sandbox/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, lessonId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create lab");

      setSessionId(data.sessionId);
      setContainerId(data.containerId);
      setPortMappings((data.portMappings as Record<string, number>) ?? {});
      setObjectives(data.template.objectives);
      setTemplateName(data.template.name);
      setPhase("running");

      addTerminalLine("system", `Container ready: ${data.containerId}`);
      addTerminalLine("system", `Lab: ${data.template.name}`);
      addTerminalLine("system", `${data.template.objectives.length} objectives · ${data.template.total_xp} XP`);
      addTerminalLine("system", "Type commands below. Use the file browser to explore.");

      // Refresh file listing
      setTimeout(() => {
        fetch("/api/sandbox/files", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ containerId: data.containerId, path: "/home/learner", action: "list" }),
        }).then(r => r.json()).then(d => { if (d.files) setFiles(d.files); }).catch(() => {});
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to launch lab");
      setPhase("error");
    }
  }, [templateId, lessonId, addTerminalLine]);

  const runCommand = useCallback(async (command: string) => {
    if (!containerId || phase !== "running") return;

    addTerminalLine("input", `$ ${command}`);

    try {
      const res = await fetch("/api/sandbox/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId, command }),
      });
      const data = await res.json();
      if (data.stdout?.trim()) {
        addTerminalLine(data.exitCode === 0 ? "output" : "error", data.stdout.trimEnd());
      }

      // Auto-refresh files after commands that might change them
      if (/^(mv|cp|rm|touch|mkdir|nano|vim|gcc|make|python|chmod|chown)/.test(command)) {
        setTimeout(() => refreshFiles(), 300);
      }
    } catch {
      addTerminalLine("error", "Failed to execute command");
    }
  }, [containerId, phase, addTerminalLine, refreshFiles]);

  const validateWork = useCallback(async () => {
    if (!containerId || !sessionId || !templateId) return;
    setPhase("validating");
    addTerminalLine("system", "Running validation checks...");

    try {
      const res = await fetch("/api/sandbox/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId, sessionId, templateId }),
      });
      const data = await res.json() as ValidationResult;

      setValidation(data);
      setPhase(data.score === 100 ? "completed" : "running");

      for (const obj of data.objectives) {
        addTerminalLine(obj.passed ? "output" : "error", `${obj.passed ? "PASS" : "FAIL"} ${obj.description}`);
      }
      addTerminalLine("system", `Score: ${data.passed}/${data.total} · +${data.totalXpEarned} XP`);
    } catch {
      setPhase("running");
      addTerminalLine("error", "Validation failed — try again");
    }
  }, [containerId, sessionId, templateId, addTerminalLine]);

  const destroyLab = useCallback(async () => {
    if (!containerId || !sessionId) return;
    try {
      await fetch("/api/sandbox/destroy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId, sessionId }),
      });
    } catch { /* best effort */ }
    setPhase("idle");
    setSessionId(null);
    setContainerId(null);
    setPortMappings({});
    setTerminal([]);
    setFiles([]);
    setFileContent(null);
    setResources(null);
    setValidation(null);
    setElapsed(0);
  }, [containerId, sessionId]);

  return {
    phase, templateName, objectives, validation, terminal, files, currentPath,
    fileContent, resources, error, elapsed, containerId, sessionId, portMappings,
    launchLab, runCommand, validateWork, destroyLab,
    refreshFiles, viewFile, setFileContent,
  };
}
