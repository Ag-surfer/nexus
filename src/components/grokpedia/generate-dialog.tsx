"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Telescope, Loader2, CheckCircle, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface GenerateDialogProps {
  onArticleReady?: (slug: string) => void;
  className?: string;
}

type GenState = "idle" | "searching" | "synthesizing" | "done" | "error";

const DOMAINS = [
  { id: "cs", label: "Computer Science" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "security", label: "Security" },
  { id: "ai-ml", label: "AI / ML" },
];

const STATE_MESSAGES: Record<GenState, string> = {
  idle: "",
  searching: "Searching the cosmos...",
  synthesizing: "Synthesizing knowledge...",
  done: "Article ready!",
  error: "Something went wrong in the void.",
};

export function GenerateDialog({ onArticleReady, className }: GenerateDialogProps) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [domain, setDomain] = useState<string>("cs");
  const [state, setState] = useState<GenState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [resultSlug, setResultSlug] = useState<string | null>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener("open-grokpedia-generate", handler);
    return () => document.removeEventListener("open-grokpedia-generate", handler);
  }, []);

  function handleClose() {
    if (state === "searching" || state === "synthesizing") return;
    setOpen(false);
    setState("idle");
    setTopic("");
    setErrorMsg("");
    setResultSlug(null);
  }

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return;
    setState("searching");
    setErrorMsg("");
    setResultSlug(null);

    try {
      setState("synthesizing");
      const res = await fetch("/api/grokpedia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), domain }),
      });

      if (!res.ok) {
        const err = await res.json() as { error?: string };
        throw new Error(err.error ?? "Generation failed");
      }

      const data = await res.json() as { slug?: string; article?: { slug: string } };
      const slug = data.slug ?? data.article?.slug ?? "";
      setResultSlug(slug);
      setState("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setState("error");
    }
  }, [topic, domain]);

  function handleNavigate() {
    if (!resultSlug) return;
    onArticleReady?.(resultSlug);
    handleClose();
  }

  const busy = state === "searching" || state === "synthesizing";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={cn("max-w-md p-0 overflow-hidden", className)}
        style={{
          background: "rgba(5,8,22,0.98)",
          border: "1px solid rgba(0,212,255,0.2)",
          boxShadow: "0 0 60px rgba(0,212,255,0.08)",
        }}
      >
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4" style={{ borderBottom: "1px solid rgba(100,140,255,0.12)" }}>
          <DialogTitle className="flex items-center gap-2.5 font-serif text-lg" style={{ color: "#c8d6f0" }}>
            <Telescope className="h-5 w-5" style={{ color: "#00d4ff" }} />
            Generate Article
          </DialogTitle>
          <DialogDescription style={{ color: "#7b8fb8" }} className="font-sans text-sm">
            What should Grokpedia know about?
          </DialogDescription>
        </DialogHeader>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Topic input */}
          <div className="space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-wider" style={{ color: "#7b8fb8" }}>
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !busy && handleGenerate()}
              placeholder="e.g. TCP/IP Fundamentals, Git Internals..."
              disabled={busy || state === "done"}
              className="w-full px-3 py-2.5 rounded-xl font-sans text-sm outline-none transition-all duration-200 disabled:opacity-50"
              style={{
                background: "rgba(15,20,50,0.85)",
                border: "1px solid rgba(100,140,255,0.12)",
                color: "#c8d6f0",
              }}
              autoFocus
            />
          </div>

          {/* Domain selector */}
          <div className="space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-wider" style={{ color: "#7b8fb8" }}>
              Domain
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DOMAINS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDomain(d.id)}
                  disabled={busy || state === "done"}
                  className={cn(
                    "px-3 py-2 rounded-lg font-sans text-xs font-medium transition-all text-left disabled:opacity-50",
                  )}
                  style={{
                    background: domain === d.id ? "rgba(0,212,255,0.1)" : "rgba(15,20,50,0.6)",
                    border: `1px solid ${domain === d.id ? "rgba(0,212,255,0.3)" : "rgba(100,140,255,0.1)"}`,
                    color: domain === d.id ? "#00d4ff" : "#7b8fb8",
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status display */}
          <AnimatePresence mode="wait">
            {state !== "idle" && (
              <motion.div
                key={state}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
                style={{
                  background: state === "error" ? "rgba(248,113,113,0.08)" : "rgba(0,212,255,0.06)",
                  border: `1px solid ${state === "error" ? "rgba(248,113,113,0.2)" : "rgba(0,212,255,0.15)"}`,
                }}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin shrink-0" style={{ color: "#00d4ff" }} />}
                {state === "done" && <CheckCircle className="h-4 w-4 shrink-0" style={{ color: "#4ade80" }} />}
                {state === "error" && <AlertCircle className="h-4 w-4 shrink-0" style={{ color: "#f87171" }} />}
                <p
                  className="font-sans text-sm"
                  style={{ color: state === "error" ? "#f87171" : state === "done" ? "#4ade80" : "#00d4ff" }}
                >
                  {state === "error" ? errorMsg : STATE_MESSAGES[state]}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer actions */}
        <div
          className="px-6 py-4 flex items-center justify-end gap-3"
          style={{ borderTop: "1px solid rgba(100,140,255,0.12)" }}
        >
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            className="px-4 py-2 rounded-lg font-sans text-sm transition-colors disabled:opacity-40"
            style={{ color: "#7b8fb8" }}
          >
            Cancel
          </button>
          {state === "done" ? (
            <button
              type="button"
              onClick={handleNavigate}
              className="px-4 py-2 rounded-lg font-sans text-sm font-medium transition-all"
              style={{
                background: "rgba(74,222,128,0.15)",
                border: "1px solid rgba(74,222,128,0.3)",
                color: "#4ade80",
              }}
            >
              View Article
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={busy || !topic.trim()}
              className="px-4 py-2 rounded-lg font-sans text-sm font-medium transition-all disabled:opacity-40"
              style={{
                background: "rgba(0,212,255,0.12)",
                border: "1px solid rgba(0,212,255,0.3)",
                color: "#00d4ff",
              }}
            >
              {busy ? "Generating..." : "Generate"}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
