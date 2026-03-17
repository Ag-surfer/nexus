export default function LearnLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-40 rounded bg-garden-surface-hover animate-pulse" />
          <div className="h-4 w-52 rounded bg-garden-surface-hover animate-pulse mt-2" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-garden-surface-hover animate-pulse" />
      </div>

      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-8 w-20 rounded-lg bg-garden-surface-hover animate-pulse" />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-40 rounded-2xl bg-garden-surface-hover animate-pulse" />
        ))}
      </div>
    </div>
  );
}
