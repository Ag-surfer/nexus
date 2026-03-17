"use client";

import { motion, AnimatePresence } from "framer-motion";
import { File, Folder, FolderOpen, ArrowUp, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileEntry } from "./use-lab";

interface LabFileBrowserProps {
  files: FileEntry[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onViewFile: (path: string) => void;
  onRefresh: () => void;
}

const extColor: Record<string, string> = {
  c: "text-garden-cyan",
  py: "text-garden-gold",
  sh: "text-garden-green",
  md: "text-garden-violet",
  html: "text-garden-rose",
  json: "text-garden-gold",
  csv: "text-garden-cyan",
  txt: "text-garden-text-muted",
  starter: "text-garden-gold",
};

function getExtColor(name: string): string {
  const ext = name.split(".").pop() ?? "";
  return extColor[ext] ?? "text-garden-text-muted";
}

export function LabFileBrowser({ files, currentPath, onNavigate, onViewFile, onRefresh }: LabFileBrowserProps) {
  const isRoot = currentPath === "/" || currentPath === "/home/learner";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className={cn(
        "rounded-2xl overflow-hidden",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-garden-border-subtle">
        <div className="flex items-center gap-2 min-w-0">
          <Folder className="h-3.5 w-3.5 text-garden-gold shrink-0" />
          <span className="font-mono text-xs text-garden-text-muted truncate">{currentPath}</span>
        </div>
        <div className="flex items-center gap-1">
          {!isRoot && (
            <button
              onClick={() => {
                const parent = currentPath.substring(0, currentPath.lastIndexOf("/")) || "/";
                onNavigate(parent);
              }}
              className="p-1 rounded hover:bg-garden-surface-hover transition-colors"
              title="Go up"
            >
              <ArrowUp className="h-3 w-3 text-garden-text-faint" />
            </button>
          )}
          <button
            onClick={onRefresh}
            className="p-1 rounded hover:bg-garden-surface-hover transition-colors"
            title="Refresh"
          >
            <RefreshCw className="h-3 w-3 text-garden-text-faint" />
          </button>
        </div>
      </div>

      {/* File list */}
      <div className="max-h-48 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {files.length === 0 ? (
            <div className="px-3 py-4 text-center">
              <span className="font-mono text-xs text-garden-text-faint">Empty directory</span>
            </div>
          ) : (
            files
              .sort((a, b) => {
                if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
                return a.name.localeCompare(b.name);
              })
              .map((file) => (
                <motion.button
                  key={file.name}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    const full = `${currentPath}/${file.name}`.replace(/\/+/g, "/");
                    if (file.isDir) {
                      onNavigate(full);
                    } else {
                      onViewFile(full);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-1.5 text-left",
                    "hover:bg-garden-surface-hover transition-colors",
                  )}
                >
                  {file.isDir ? (
                    <FolderOpen className="h-3.5 w-3.5 text-garden-gold shrink-0" />
                  ) : (
                    <File className={cn("h-3.5 w-3.5 shrink-0", getExtColor(file.name))} />
                  )}
                  <span className={cn(
                    "font-mono text-xs truncate flex-1",
                    file.isDir ? "text-garden-gold" : "text-garden-text",
                  )}>
                    {file.name}
                  </span>
                  <span className="font-mono text-[10px] text-garden-text-faint shrink-0">
                    {file.isDir ? "" : file.size}
                  </span>
                </motion.button>
              ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
