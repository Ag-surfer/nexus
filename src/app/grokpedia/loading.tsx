import { GrokpediaLayout } from "@/components/grokpedia/grokpedia-layout";

export default function GrokpediaLoading() {
  return (
    <GrokpediaLayout>
      <div className="flex h-[calc(100vh-8rem)] gap-4">
        {/* Sidebar skeleton */}
        <div
          className="w-72 shrink-0 rounded-2xl p-4 space-y-3 galactic-card"
        >
          <div className="h-8 w-full rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.08)" }} />
          <div className="h-8 w-full rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.06)" }} />
          <div className="flex gap-1">
            {[40, 30, 50, 45, 40].map((w, i) => (
              <div key={i} className="h-5 rounded-md animate-pulse" style={{ width: `${w}px`, background: "rgba(100,140,255,0.06)" }} />
            ))}
          </div>
          <div className="space-y-2 pt-2">
            {[75, 90, 60, 80, 70].map((w, i) => (
              <div key={i} className="h-14 w-full rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.05)" }} />
            ))}
          </div>
        </div>

        {/* Content skeleton */}
        <div className="flex-1 rounded-2xl galactic-card p-6 space-y-4">
          <div className="h-8 w-2/3 rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.08)" }} />
          <div className="h-4 w-1/3 rounded-lg animate-pulse" style={{ background: "rgba(100,140,255,0.06)" }} />
          <div className="h-20 w-full rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.06)" }} />
          {[90, 80, 95, 70, 85].map((w, i) => (
            <div key={i} className="h-3 rounded-lg animate-pulse" style={{ width: `${w}%`, background: "rgba(100,140,255,0.04)" }} />
          ))}
        </div>
      </div>
    </GrokpediaLayout>
  );
}
