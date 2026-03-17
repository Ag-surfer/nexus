import { cn } from "@/lib/utils";

function SkeletonBox({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-garden-surface-hover animate-pulse",
        className
      )}
    />
  );
}

function StatSkeleton() {
  return (
    <div className="rounded-2xl bg-garden-surface/75 border border-garden-border-subtle p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-8 w-8 rounded-lg bg-garden-surface-hover animate-pulse" />
        <div className="h-3 w-16 rounded bg-garden-surface-hover animate-pulse" />
      </div>
      <div className="h-7 w-24 rounded bg-garden-surface-hover animate-pulse" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4">
        <div className="rounded-2xl bg-garden-surface/75 border border-garden-border-subtle p-5">
          <div className="flex justify-between mb-3">
            <div className="h-5 w-32 rounded bg-garden-surface-hover animate-pulse" />
            <div className="h-5 w-28 rounded bg-garden-surface-hover animate-pulse" />
          </div>
          <SkeletonBox className="h-3 w-full rounded-full" />
        </div>
        <SkeletonBox className="min-w-[140px] h-[108px]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-garden-surface/75 border border-garden-border-subtle p-5">
          <div className="h-5 w-24 rounded bg-garden-surface-hover animate-pulse mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-3">
                <div className="h-2 w-2 rounded-full bg-garden-surface-hover animate-pulse" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-3/4 rounded bg-garden-surface-hover animate-pulse" />
                  <div className="h-1.5 w-full rounded-full bg-garden-surface-hover animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-garden-surface/75 border border-garden-border-subtle p-5">
          <div className="h-5 w-28 rounded bg-garden-surface-hover animate-pulse mb-4" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-start gap-3 px-2 py-2">
                <div className="h-4 w-4 rounded bg-garden-surface-hover animate-pulse mt-0.5" />
                <div className="flex-1 space-y-1">
                  <div className="h-4 w-2/3 rounded bg-garden-surface-hover animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-garden-surface-hover animate-pulse" />
                </div>
                <div className="h-3 w-12 rounded bg-garden-surface-hover animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
