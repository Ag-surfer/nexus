export default function AchievementsLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-40 rounded bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-32 rounded bg-garden-surface-hover animate-pulse mt-2" />
      </div>

      <div className="flex gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 w-20 rounded-lg bg-garden-surface-hover animate-pulse" />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl bg-garden-surface-hover animate-pulse" />
        ))}
      </div>
    </div>
  );
}
