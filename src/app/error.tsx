"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Flower2 } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4 text-center rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle px-10 py-12"
      >
        <Flower2 className="h-12 w-12 text-garden-rose/60" />
        <h2 className="font-serif text-2xl font-bold text-garden-text">
          Something went awry
        </h2>
        <p className="text-sm text-garden-text-muted max-w-sm">
          Even the healthiest gardens encounter storms. Let&apos;s try tending
          to this again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-2 rounded-lg bg-garden-gold/10 border border-garden-gold/20 px-5 py-2 text-sm font-medium text-garden-gold hover:bg-garden-gold/20 transition-colors"
        >
          Try Again
        </button>
      </motion.div>
    </div>
  );
}
