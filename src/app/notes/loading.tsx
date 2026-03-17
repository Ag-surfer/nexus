export default function NotesLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-24 rounded bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-52 rounded bg-garden-surface-hover animate-pulse mt-2" />
      </div>

      <div className="flex gap-3">
        <div className="h-10 w-64 rounded-xl bg-garden-surface-hover animate-pulse" />
        <div className="h-10 w-16 rounded-lg bg-garden-surface-hover animate-pulse" />
        <div className="h-10 w-20 rounded-lg bg-garden-surface-hover animate-pulse" />
        <div className="h-10 w-24 rounded-lg bg-garden-surface-hover animate-pulse" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-garden-surface-hover animate-pulse h-44" />
        ))}
      </div>
    </div>
  );
}
