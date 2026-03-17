"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Terminal, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TerminalLine } from "./use-lab";

interface LabTerminalProps {
  lines: TerminalLine[];
  onCommand: (command: string) => void;
  disabled?: boolean;
}

const lineStyles: Record<string, { color: string; prefix: string }> = {
  input: { color: "text-garden-gold", prefix: "" },
  output: { color: "text-garden-text", prefix: "" },
  error: { color: "text-garden-rose", prefix: "" },
  system: { color: "text-garden-cyan", prefix: "» " },
};

export function LabTerminal({ lines, onCommand, disabled }: LabTerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [expanded, setExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    onCommand(input.trim());
    setHistory((h) => [...h, input.trim()]);
    setHistoryIdx(-1);
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIdx = historyIdx < history.length - 1 ? historyIdx + 1 : historyIdx;
      setHistoryIdx(newIdx);
      if (newIdx >= 0) setInput(history[history.length - 1 - newIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIdx = historyIdx > 0 ? historyIdx - 1 : -1;
      setHistoryIdx(newIdx);
      setInput(newIdx >= 0 ? history[history.length - 1 - newIdx] : "");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      onClick={() => inputRef.current?.focus()}
      className={cn(
        "rounded-2xl overflow-hidden flex flex-col",
        "bg-garden-bg-deep border border-garden-border-subtle",
        expanded && "fixed inset-4 z-50",
      )}
    >
      {/* macOS-style title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-garden-surface/90 backdrop-blur-sm border-b border-garden-border-subtle">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-garden-rose/80" />
            <span className="h-3 w-3 rounded-full bg-garden-gold/80" />
            <span className="h-3 w-3 rounded-full bg-garden-green/80" />
          </div>
          <div className="flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-garden-green" />
            <span className="font-mono text-xs text-garden-text-muted">Terminal</span>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className="p-1 rounded hover:bg-garden-surface-hover transition-colors"
        >
          {expanded ? (
            <Minimize2 className="h-3 w-3 text-garden-text-faint" />
          ) : (
            <Maximize2 className="h-3 w-3 text-garden-text-faint" />
          )}
        </button>
      </div>

      {/* Output */}
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed",
          expanded ? "h-full" : "h-72",
        )}
      >
        {lines.map((line, i) => {
          const style = lineStyles[line.type] ?? lineStyles.output;
          return (
            <div key={i} className={cn("whitespace-pre-wrap", style.color)}>
              {style.prefix}{line.content}
            </div>
          );
        })}
        {disabled && (
          <div className="text-garden-text-faint animate-pulse">Processing...</div>
        )}
      </div>

      {/* Input with realistic prompt */}
      <form onSubmit={handleSubmit} className="border-t border-garden-border-subtle bg-garden-bg-deep/50">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <span className="font-mono text-xs text-garden-green shrink-0 select-none">
            learner@nexus:~$
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={disabled ? "waiting..." : ""}
            autoFocus
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className={cn(
              "flex-1 bg-transparent font-mono text-xs",
              "text-garden-text placeholder:text-garden-text-faint",
              "focus:outline-none caret-garden-green",
              "disabled:opacity-50",
            )}
          />
        </div>
      </form>

      {expanded && (
        <div
          className="fixed inset-0 bg-black/50 -z-10"
          onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
        />
      )}
    </motion.div>
  );
}
