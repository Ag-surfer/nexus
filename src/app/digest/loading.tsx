export default function DigestLoading() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded-xl bg-garden-surface-hover animate-pulse" />
          <div className="h-4 w-36 rounded-lg bg-garden-surface-hover animate-pulse" />
        </div>
        <div className="h-10 w-72 rounded-xl bg-garden-surface-hover animate-pulse" />
      </div>

      {/* Hero stats skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl p-5 bg-garden-surface/75 border border-garden-border-subtle space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-garden-surface-hover animate-pulse" />
              <div className="h-3 w-20 rounded bg-garden-surface-hover animate-pulse" />
            </div>
            <div className="h-7 w-24 rounded-lg bg-garden-surface-hover animate-pulse" />
          </div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="rounded-2xl p-5 bg-garden-surface/75 border border-garden-border-subtle space-y-4">
        <div className="h-5 w-32 rounded-lg bg-garden-surface-hover animate-pulse" />
        <div className="space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-3 w-8 rounded bg-garden-surface-hover animate-pulse" />
              <div
                className="h-7 rounded-md bg-garden-surface-hover animate-pulse"
                style={{ width: `${30 + Math.round((i * 47) % 55)}%` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Domain + Streak skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-2xl p-5 bg-garden-surface/75 border border-garden-border-subtle space-y-4">
            <div className="h-5 w-36 rounded-lg bg-garden-surface-hover animate-pulse" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="space-y-1.5">
                  <div className="h-3 w-28 rounded bg-garden-surface-hover animate-pulse" />
                  <div className="h-2 w-full rounded-full bg-garden-surface-hover animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Insights skeleton */}
      <div className="rounded-2xl p-5 bg-garden-surface/75 border border-garden-border-subtle space-y-3">
        <div className="h-5 w-20 rounded-lg bg-garden-surface-hover animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 rounded-xl border border-garden-border-subtle p-3.5">
            <div className="h-4 w-4 rounded bg-garden-surface-hover animate-pulse shrink-0 mt-0.5" />
            <div className="h-4 rounded bg-garden-surface-hover animate-pulse" style={{ width: `${55 + i * 15}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
