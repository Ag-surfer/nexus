export default function ReviewLoading() {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="text-center mb-8 space-y-2">
        <div className="h-8 w-40 mx-auto rounded-lg bg-garden-surface-hover animate-pulse" />
        <div className="h-4 w-52 mx-auto rounded bg-garden-surface-hover animate-pulse" />
      </div>
      <div className="w-full max-w-lg mx-auto space-y-4">
        <div className="h-1.5 w-full rounded-full bg-garden-surface-hover animate-pulse" />
        <div className="h-[280px] rounded-2xl bg-garden-surface-hover animate-pulse" />
      </div>
    </div>
  );
}
