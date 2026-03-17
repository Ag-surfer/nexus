"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, ExternalLink, BookOpen, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

interface SourceToggle {
  id: string;
  label: string;
  enabled: boolean;
}

interface ResearchResult {
  research: {
    title: string;
    summary: string;
    sections: { heading: string; content: string; sources: string[] }[];
    keyTakeaways: string[];
    relatedTopics: string[];
    confidence: number;
    noteId?: string;
    searchMeta?: {
      totalSources: number;
      searchDuration: number;
      sourceTypes: string[];
    };
  };
  noteId: string | null;
  sources: { totalSources: number; searchDuration: number; sourceTypes: string[] } | null;
}

const DEFAULT_SOURCES: SourceToggle[] = [
  { id: "reddit", label: "Reddit", enabled: true },
  { id: "hackernews", label: "Hacker News", enabled: true },
  { id: "stackoverflow", label: "Stack Overflow", enabled: true },
  { id: "devto", label: "DEV.to", enabled: true },
];

type SearchState = "idle" | "searching" | "done" | "error";

export function DeepSearchDialog() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [sources, setSources] = useState<SourceToggle[]>(DEFAULT_SOURCES);
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener("open-deep-search-dialog", handler);
    return () => document.removeEventListener("open-deep-search-dialog", handler);
  }, []);

  const toggleSource = useCallback((id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    );
  }, []);

  const handleSearch = useCallback(async () => {
    if (!topic.trim()) return;
    setState("searching");
    setResult(null);
    setErrorMsg("");

    try {
      const enabledSources = sources.filter((s) => s.enabled).map((s) => s.id);
      const res = await fetch("/api/deep-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          sources: enabledSources.length > 0 ? enabledSources : undefined,
          autoSave: true,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Search failed" }));
        throw new Error((errData as { error: string }).error || "Search failed");
      }

      const data = (await res.json()) as ResearchResult;
      setResult(data);
      setState("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred");
      setState("error");
    }
  }, [topic, sources]);

  function handleClose() {
    setOpen(false);
    // Reset state after close animation
    setTimeout(() => {
      setTopic("");
      setSources(DEFAULT_SOURCES);
      setState("idle");
      setResult(null);
      setErrorMsg("");
    }, 200);
  }

  function handleViewNote() {
    const noteId = result?.noteId ?? result?.research?.noteId;
    handleClose();
    if (noteId) {
      router.push("/notes");
      router.refresh();
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
      <DialogContent
        className={cn(
          "bg-garden-surface border-garden-border-subtle",
          state === "done" ? "sm:max-w-lg" : "sm:max-w-md",
        )}
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-garden-text flex items-center gap-2">
            <Search className="h-4 w-4 text-garden-gold" />
            Deep Search
          </DialogTitle>
          <DialogDescription className="text-garden-text-muted text-xs">
            Research a topic across Reddit, Hacker News, Stack Overflow, and DEV.to
          </DialogDescription>
        </DialogHeader>

        {/* Search Input */}
        <div className="space-y-3">
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && state !== "searching") handleSearch();
              }}
              placeholder="What do you want to research?"
              disabled={state === "searching"}
              className="w-full px-3 py-2 rounded-lg bg-garden-bg/50 border border-garden-border-subtle text-sm text-garden-text placeholder:text-garden-text-faint focus:outline-none focus:border-garden-gold/40 transition-colors disabled:opacity-50"
              autoFocus
            />
          </div>

          {/* Source Toggles */}
          <div className="flex flex-wrap gap-1.5">
            {sources.map((source) => (
              <button
                key={source.id}
                type="button"
                onClick={() => toggleSource(source.id)}
                disabled={state === "searching"}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider border transition-colors",
                  source.enabled
                    ? "bg-garden-gold/10 border-garden-gold/30 text-garden-gold"
                    : "bg-garden-bg/30 border-garden-border-subtle text-garden-text-faint hover:text-garden-text-muted",
                  state === "searching" && "opacity-50 cursor-not-allowed",
                )}
              >
                {source.label}
              </button>
            ))}
          </div>

          {/* Search Button */}
          {state !== "done" && (
            <button
              type="button"
              onClick={handleSearch}
              disabled={!topic.trim() || state === "searching"}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-garden-gold text-garden-bg text-sm font-medium hover:bg-garden-gold-dim transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state === "searching" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching across sources...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Search
                </>
              )}
            </button>
          )}

          {/* Error State */}
          {state === "error" && (
            <div className="rounded-lg bg-garden-rose/10 border border-garden-rose/20 px-3 py-2">
              <p className="text-xs text-garden-rose">{errorMsg}</p>
            </div>
          )}

          {/* Results Preview */}
          {state === "done" && result && (
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {/* Summary */}
              <div className="rounded-lg bg-garden-bg/50 border border-garden-border-subtle p-3 space-y-2">
                <h3 className="font-serif text-sm font-semibold text-garden-text">
                  {result.research.title}
                </h3>
                <p className="text-xs text-garden-text-muted leading-relaxed">
                  {result.research.summary}
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-3 text-[10px] font-mono text-garden-text-faint uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  {result.sources?.totalSources ?? result.research.searchMeta?.totalSources ?? 0} sources
                </span>
                <span>{result.research.sections.length} sections</span>
                <span>{result.research.keyTakeaways.length} takeaways</span>
                <span>confidence: {result.research.confidence}%</span>
              </div>

              {/* Sections preview */}
              <div className="space-y-1.5">
                {result.research.sections.map((section, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-garden-surface-hover/50 text-xs"
                  >
                    <BookOpen className="h-3 w-3 text-garden-gold shrink-0" />
                    <span className="text-garden-text truncate">{section.heading}</span>
                    <span className="ml-auto text-garden-text-faint font-mono text-[9px] shrink-0">
                      {section.sources.length} src
                    </span>
                  </div>
                ))}
              </div>

              {/* View in Knowledge Vault */}
              <button
                type="button"
                onClick={handleViewNote}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-garden-gold text-garden-bg text-sm font-medium hover:bg-garden-gold-dim transition-colors"
              >
                <CheckCircle className="h-4 w-4" />
                View in Knowledge Vault
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
