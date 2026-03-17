import { cn } from "@/lib/utils";

function PulseBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-garden-surface-hover",
        className,
      )}
    />
  );
}

function NodeSkeleton() {
  return (
    <div className="flex flex-col items-start gap-0">
      <div className="animate-pulse w-[52px] h-[52px] rounded-2xl bg-garden-surface-hover" />
      <div className="w-[2px] h-6 bg-garden-surface-hover animate-pulse mx-auto ml-[25px]" />
      <div className="animate-pulse w-[52px] h-[52px] rounded-2xl bg-garden-surface-hover" />
      <div className="w-[2px] h-6 bg-garden-surface-hover animate-pulse mx-auto ml-[25px]" />
      <div className="animate-pulse w-[52px] h-[52px] rounded-2xl bg-garden-surface-hover" />
    </div>
  );
}

export default function SkillsLoading() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="space-y-2">
        <PulseBlock className="h-7 w-36" />
        <PulseBlock className="h-4 w-64" />
      </div>

      {/* Stats bar */}
      <div className="flex gap-8 px-1">
        {(["w-40", "w-28", "w-24", "w-32"] as const).map((w, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <PulseBlock className="h-7 w-10" />
            <PulseBlock className={`h-3 ${w}`} />
          </div>
        ))}
      </div>

      {/* Legend */}
      <PulseBlock className="h-24 w-full rounded-2xl" />

      {/* Map area */}
      <div className="rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-6">
        <div className="flex gap-10">
          {["w-40", "w-32", "w-44"].map((w, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-6 min-w-[180px]">
              {/* Column header */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <PulseBlock className="h-6 w-6 rounded-full" />
                  <PulseBlock className={`h-5 ${w}`} />
                </div>
                <PulseBlock className="h-px w-full opacity-30" />
              </div>

              {/* Nodes */}
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-1">
                  <PulseBlock className="h-3 w-24 mb-2" />
                  <NodeSkeleton />
                </div>
                {colIdx === 0 && (
                  <div className="flex flex-col gap-1">
                    <PulseBlock className="h-3 w-20 mb-2" />
                    <div className="flex flex-col items-start gap-0">
                      <div className="animate-pulse w-[52px] h-[52px] rounded-2xl bg-garden-surface-hover" />
                      <div className="w-[2px] h-6 bg-garden-surface-hover animate-pulse mx-auto ml-[25px]" />
                      <div className="animate-pulse w-[52px] h-[52px] rounded-2xl bg-garden-surface-hover" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
