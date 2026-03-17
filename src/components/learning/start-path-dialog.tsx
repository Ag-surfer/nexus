"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface StartPathDialogProps {
  variant?: "button" | "cta" | "hidden";
}

export function StartPathDialog({ variant = "button" }: StartPathDialogProps) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener("open-start-path-dialog", handler);
    return () => document.removeEventListener("open-start-path-dialog", handler);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_curriculum", payload: { topic: topic.trim() } }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate curriculum");

      const pathId = data.data?.pathId;
      setOpen(false);
      setTopic("");
      toast.success("Path created!", { description: "ATLAS designed your curriculum" });
      router.push(pathId ? `/learn/${pathId}` : "/learn");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {variant === "cta" ? (
        <button
          onClick={() => setOpen(true)}
          className={cn(
            "flex items-center gap-2 rounded-xl px-5 py-2.5",
            "bg-garden-gold text-garden-bg font-sans text-sm font-medium",
            "hover:bg-garden-gold-dim transition-colors",
          )}
        >
          <Sprout className="h-4 w-4" />
          Start Learning
        </button>
      ) : variant === "hidden" ? null : (
        <button
          onClick={() => setOpen(true)}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2",
            "bg-garden-surface border border-garden-border-subtle",
            "text-garden-text-muted text-sm hover:text-garden-text",
            "hover:border-garden-gold/25 transition-colors",
          )}
        >
          <Plus className="h-4 w-4" />
          New Path
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => !loading && setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "w-full max-w-md mx-4 rounded-2xl p-6",
                "bg-garden-surface border border-garden-border-subtle",
              )}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-garden-gold-soft">
                  <Sprout className="h-5 w-5 text-garden-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-garden-text">Plant a New Seed</h2>
                  <p className="text-xs text-garden-text-muted">ATLAS will design your curriculum</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="What do you want to learn? (e.g., Rust, Docker, Cybersecurity)"
                  disabled={loading}
                  autoFocus
                  className={cn(
                    "w-full rounded-xl px-4 py-3 text-sm",
                    "bg-garden-bg border border-garden-border-subtle",
                    "text-garden-text placeholder:text-garden-text-faint",
                    "focus:outline-none focus:border-garden-gold/50",
                    "disabled:opacity-50",
                  )}
                />

                {error && (
                  <p className="mt-2 text-xs text-garden-rose">{error}</p>
                )}

                <div className="flex items-center justify-between mt-4">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    disabled={loading}
                    className="text-sm text-garden-text-muted hover:text-garden-text transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!topic.trim() || loading}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-5 py-2.5",
                      "bg-garden-gold text-garden-bg font-sans text-sm font-medium",
                      "hover:bg-garden-gold-dim transition-colors",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                    )}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        ATLAS is cultivating...
                      </>
                    ) : (
                      "Generate Curriculum"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
