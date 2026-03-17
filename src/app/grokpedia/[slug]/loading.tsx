import { GrokpediaLayout } from "@/components/grokpedia/grokpedia-layout";

export default function ArticleLoading() {
  return (
    <GrokpediaLayout>
      <div className="max-w-3xl mx-auto py-4 space-y-5">
        <div className="h-9 w-4/5 rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.08)" }} />
        <div className="flex gap-3">
          {[60, 100, 80].map((w, i) => (
            <div key={i} className="h-5 rounded-lg animate-pulse" style={{ width: `${w}px`, background: "rgba(100,140,255,0.06)" }} />
          ))}
        </div>
        <div className="h-20 w-full rounded-xl animate-pulse" style={{ background: "rgba(100,140,255,0.06)" }} />
        <div className="space-y-3 pt-4">
          {[95, 80, 90, 70, 85, 75, 60, 88].map((w, i) => (
            <div key={i} className="h-3 rounded-lg animate-pulse" style={{ width: `${w}%`, background: "rgba(100,140,255,0.04)" }} />
          ))}
        </div>
      </div>
    </GrokpediaLayout>
  );
}
