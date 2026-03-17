export default function LabTemplateLoading() {
  return (
    <div className="space-y-6">
      {/* Back link skeleton */}
      <div className="h-4 w-24 rounded bg-garden-surface-hover animate-pulse" />

      {/* Header card skeleton */}
      <div className="rounded-2xl p-6 bg-garden-surface-hover animate-pulse h-44" />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left column */}
        <div className="space-y-5">
          <div className="rounded-2xl p-5 bg-garden-surface-hover animate-pulse h-64" />
          <div className="rounded-2xl p-5 bg-garden-surface-hover animate-pulse h-48" />
        </div>

        {/* Right column — lab panel skeleton */}
        <div className="rounded-2xl bg-garden-surface-hover animate-pulse h-80" />
      </div>
    </div>
  );
}
