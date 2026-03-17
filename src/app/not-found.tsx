import Link from "next/link";
import { Sprout } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — NEXUS",
  description: "This path hasn't been planted yet",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-garden-bg p-6">
      <div className="flex flex-col items-center gap-5 text-center rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle px-12 py-16 max-w-md w-full">
        <div className="relative">
          <span className="font-mono text-7xl font-semibold text-garden-gold">
            404
          </span>
          <div className="absolute -top-3 -right-6 w-16 h-16 rounded-full bg-garden-gold/10 blur-2xl pointer-events-none" />
        </div>

        <Sprout className="h-10 w-10 text-garden-gold/50 -mt-2" />

        <div>
          <h1 className="font-serif text-2xl font-bold text-garden-text">
            Page not found
          </h1>
          <p className="text-sm text-garden-text-muted mt-2 max-w-xs">
            This path hasn&apos;t been planted yet. Maybe it&apos;s still
            germinating, or perhaps it drifted off in the breeze.
          </p>
        </div>

        <Link
          href="/"
          className="mt-2 rounded-lg bg-garden-gold/10 border border-garden-gold/25 px-6 py-2.5 text-sm font-medium text-garden-gold hover:bg-garden-gold/20 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-garden-gold/40"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
