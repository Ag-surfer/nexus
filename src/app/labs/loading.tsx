export default function LabsLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-24 rounded bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-48 rounded bg-garden-surface-hover animate-pulse mt-2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-48 rounded-2xl bg-garden-surface-hover animate-pulse" />
        ))}
      </div>
    </div>
  );
}
