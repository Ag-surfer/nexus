"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface Shortcut {
  keys: string[];
  description: string;
}

interface ShortcutGroup {
  title: string;
  shortcuts: Shortcut[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["1"], description: "Dashboard" },
      { keys: ["2"], description: "Learn" },
      { keys: ["3"], description: "Labs" },
      { keys: ["4"], description: "Progress" },
      { keys: ["5"], description: "Review" },
      { keys: ["6"], description: "Achievements" },
      { keys: ["7"], description: "Notes" },
      { keys: ["8"], description: "Digest" },
      { keys: ["9"], description: "Challenge" },
    ],
  },
  {
    title: "Global",
    shortcuts: [
      { keys: ["⌘", "K"], description: "Command palette" },
      { keys: ["?"], description: "Keyboard shortcuts" },
    ],
  },
  {
    title: "Review Session",
    shortcuts: [
      { keys: ["Space"], description: "Flip card" },
      { keys: ["0-5"], description: "Rate recall quality" },
    ],
  },
  {
    title: "Challenge Mode",
    shortcuts: [
      { keys: ["G", "→"], description: "Got it (correct)" },
      { keys: ["M", "←"], description: "Missed (incorrect)" },
    ],
  },
  {
    title: "Notes Editor",
    shortcuts: [
      { keys: ["⌘", "B"], description: "Bold" },
      { keys: ["⌘", "I"], description: "Italic" },
      { keys: ["⌘", "K"], description: "Insert link" },
      { keys: ["⌘", "S"], description: "Save note" },
    ],
  },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={cn(
              "fixed z-50 inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2",
              "md:w-[520px] md:max-h-[70vh]",
              "rounded-2xl bg-garden-surface/95 backdrop-blur-xl",
              "border border-garden-border-subtle",
              "overflow-y-auto",
            )}
          >
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b border-garden-border-subtle bg-garden-surface/95 backdrop-blur-xl rounded-t-2xl">
              <div className="flex items-center gap-2">
                <Keyboard className="h-4 w-4 text-garden-gold" />
                <h2 className="font-serif text-base font-bold text-garden-text">Keyboard Shortcuts</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Shortcut groups */}
            <div className="p-5 space-y-5">
              {SHORTCUT_GROUPS.map((group, gi) => (
                <motion.div
                  key={group.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.05 }}
                >
                  <h3 className="font-mono text-[10px] uppercase tracking-wider text-garden-text-faint mb-2">
                    {group.title}
                  </h3>
                  <div className="space-y-1">
                    {group.shortcuts.map((shortcut) => (
                      <div
                        key={shortcut.description}
                        className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-garden-surface-hover transition-colors"
                      >
                        <span className="text-sm text-garden-text-muted">{shortcut.description}</span>
                        <div className="flex items-center gap-1">
                          {shortcut.keys.map((key, ki) => (
                            <span key={ki}>
                              {ki > 0 && <span className="text-garden-text-faint text-[10px] mx-0.5">+</span>}
                              <kbd className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md border border-garden-border bg-garden-bg-deep font-mono text-[11px] text-garden-text-muted">
                                {key}
                              </kbd>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 px-5 py-3 border-t border-garden-border-subtle bg-garden-surface/95 backdrop-blur-xl rounded-b-2xl">
              <p className="text-center text-[10px] text-garden-text-faint">
                Press <kbd className="mx-0.5 px-1 py-0.5 rounded border border-garden-border bg-garden-bg-deep font-mono text-[10px]">?</kbd> to toggle this dialog
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
