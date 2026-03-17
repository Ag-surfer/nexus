"use client";

import { useEffect } from "react";
import { GrokpediaLayout } from "@/components/grokpedia/grokpedia-layout";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ArticleError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[Grokpedia/Article]", error);
  }, [error]);

  return (
    <GrokpediaLayout>
      <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] text-center">
        <AlertCircle className="h-10 w-10 mb-4" style={{ color: "rgba(248,113,113,0.4)" }} />
        <h2 className="font-serif text-xl font-bold mb-2" style={{ color: "#c8d6f0" }}>
          Article lost in space
        </h2>
        <p className="font-sans text-sm mb-6 max-w-xs" style={{ color: "#7b8fb8" }}>
          This article drifted into the void. Try navigating back or regenerating it.
        </p>
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-sans text-sm font-medium"
          style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#00d4ff" }}
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    </GrokpediaLayout>
  );
}
