export default function SettingsLoading() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="h-8 w-24 rounded bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-52 rounded bg-garden-surface-hover animate-pulse mt-2" />
      </div>

      {[180, 100, 160, 96].map((h, i) => (
        <div
          key={i}
          className="rounded-2xl border border-garden-border-subtle bg-garden-surface-hover animate-pulse"
          style={{ height: h }}
        />
      ))}
    </div>
  );
}
