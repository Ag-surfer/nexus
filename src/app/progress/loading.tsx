export default function ProgressLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-32 rounded bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-48 rounded bg-garden-surface-hover animate-pulse mt-2" />
      </div>

      <div className="h-32 rounded-2xl bg-garden-surface-hover animate-pulse" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-56 rounded-2xl bg-garden-surface-hover animate-pulse" />
        <div className="h-56 rounded-2xl bg-garden-surface-hover animate-pulse" />
      </div>

      <div className="h-40 rounded-2xl bg-garden-surface-hover animate-pulse" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-garden-surface-hover animate-pulse" />
        ))}
      </div>
    </div>
  );
}
