"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, FileText, Copy, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface LabFileViewerProps {
  path: string;
  content: string;
  onClose: () => void;
}

const langMap: Record<string, string> = {
  c: "C", py: "Python", sh: "Bash", md: "Markdown", html: "HTML",
  json: "JSON", csv: "CSV", txt: "Text", starter: "Starter",
  js: "JavaScript", ts: "TypeScript", rs: "Rust", go: "Go",
};

export function LabFileViewer({ path, content, onClose }: LabFileViewerProps) {
  const [copied, setCopied] = useState(false);
  const fileName = path.split("/").pop() ?? path;
  const ext = fileName.split(".").pop() ?? "";
  const lang = langMap[ext] ?? "Text";

  function handleCopy() {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        className={cn(
          "rounded-2xl overflow-hidden",
          "bg-garden-bg-deep border border-garden-border-subtle",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-garden-surface border-b border-garden-border-subtle">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-3.5 w-3.5 text-garden-cyan shrink-0" />
            <span className="font-mono text-xs text-garden-text truncate">{fileName}</span>
            <span className="font-mono text-[10px] text-garden-text-faint px-1.5 py-0.5 bg-garden-bg-deep rounded">
              {lang}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-garden-surface-hover transition-colors"
              title="Copy contents"
            >
              {copied ? (
                <Check className="h-3 w-3 text-garden-green" />
              ) : (
                <Copy className="h-3 w-3 text-garden-text-faint" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-garden-surface-hover transition-colors"
            >
              <X className="h-3 w-3 text-garden-text-faint" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-h-64 overflow-y-auto p-3">
          <pre className="font-mono text-xs text-garden-text leading-relaxed whitespace-pre-wrap">
            {content.split("\n").map((line, i) => (
              <div key={i} className="flex">
                <span className="select-none text-garden-text-faint w-8 shrink-0 text-right pr-3">
                  {i + 1}
                </span>
                <span>{line}</span>
              </div>
            ))}
          </pre>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
