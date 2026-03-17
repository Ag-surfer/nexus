export default function LearnPathLoading() {
  return (
    <div className="flex flex-col md:flex-row gap-4 min-h-[70vh]">
      {/* Left panel skeleton */}
      <div className="flex-1 md:w-3/5 space-y-4">
        <div className="h-14 rounded-2xl bg-garden-surface-hover animate-pulse" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-24 rounded-xl bg-garden-surface-hover animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-garden-surface-hover animate-pulse" />
      </div>

      {/* Right panel skeleton */}
      <div className="md:w-2/5 space-y-3">
        <div className="h-10 rounded-xl bg-garden-surface-hover animate-pulse" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl bg-garden-surface-hover animate-pulse"
              style={{ height: i % 2 === 0 ? 48 : 64, opacity: 1 - i * 0.15 }}
            />
          ))}
        </div>
        <div className="h-12 rounded-xl bg-garden-surface-hover animate-pulse" />
      </div>
    </div>
  );
}
