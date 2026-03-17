"use client";

import { useState, useCallback, useRef } from "react";
import { Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchHit {
  slug: string;
  title: string;
  domain: string;
  snippet: string | null;
}

interface ArticleSearchProps {
  onSelect?: (slug: string) => void;
  className?: string;
}

export function ArticleSearch({ onSelect, className }: ArticleSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback((value: string) => {
    setQuery(value);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (value.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/grokpedia/search?q=${encodeURIComponent(value)}`);
        if (res.ok) {
          const data = await res.json() as { results: SearchHit[] };
          setResults(data.results ?? []);
          setOpen(true);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
  }, []);

  function handleSelect(slug: string) {
    setOpen(false);
    setQuery("");
    setResults([]);
    onSelect?.(slug);
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200"
        style={{
          background: "var(--space-surface, rgba(15,20,50,0.85))",
          border: "1px solid var(--space-border, rgba(100,140,255,0.12))",
        }}
        onFocus={() => query.length >= 2 && results.length > 0 && setOpen(true)}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" style={{ color: "var(--space-accent, #00d4ff)" }} />
        ) : (
          <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--space-text-muted, #7b8fb8)" }} />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => query.length >= 2 && results.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search the cosmos..."
          className="flex-1 bg-transparent font-sans text-sm outline-none placeholder:text-[var(--space-text-faint,#4a5a7a)]"
          style={{ color: "var(--space-text, #c8d6f0)" }}
        />
      </div>

      {/* Results dropdown */}
      {open && results.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden z-50 shadow-xl"
          style={{
            background: "rgba(8,12,26,0.97)",
            border: "1px solid var(--space-border-accent, rgba(0,212,255,0.25))",
          }}
        >
          {results.map((hit) => (
            <button
              key={hit.slug}
              type="button"
              onMouseDown={() => handleSelect(hit.slug)}
              className="w-full text-left px-3 py-2.5 transition-colors"
              style={{ borderBottom: "1px solid rgba(100,140,255,0.08)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(0,212,255,0.06)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              <p className="font-sans text-sm truncate" style={{ color: "var(--space-text, #c8d6f0)" }}>
                {hit.title}
              </p>
              {hit.snippet && (
                <p
                  className="font-sans text-xs mt-0.5 truncate"
                  style={{ color: "var(--space-text-faint, #4a5a7a)" }}
                  dangerouslySetInnerHTML={{ __html: hit.snippet }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
