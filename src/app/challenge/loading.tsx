import { cn } from "@/lib/utils";

function Pulse({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-garden-surface animate-pulse", className)} />
  );
}

export default function ChallengeLoading() {
  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8">
      {/* Header skeleton */}
      <div className="text-center space-y-3">
        <Pulse className="h-8 w-48 mx-auto" />
        <Pulse className="h-4 w-72 mx-auto" />
      </div>

      {/* Mode cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-garden-surface/75 border border-garden-border-subtle p-6 space-y-4 animate-pulse"
          >
            <Pulse className="h-10 w-10 rounded-xl" />
            <Pulse className="h-5 w-24" />
            <Pulse className="h-3 w-full" />
            <Pulse className="h-3 w-3/4" />
            <Pulse className="h-9 w-full rounded-xl mt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
