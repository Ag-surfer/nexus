import { ExternalLink } from "lucide-react";

interface Source {
  id: string;
  url: string;
  title: string;
  siteName: string | null;
  snippet: string | null;
  citationIndex: number;
}

interface CitationPanelProps {
  sources: Source[];
  className?: string;
}

export function CitationPanel({ sources, className }: CitationPanelProps) {
  if (!sources.length) return null;

  return (
    <section
      id="citations"
      className={className}
      style={{ borderTop: "1px solid var(--space-border, rgba(100,140,255,0.12))", paddingTop: "1.25rem" }}
    >
      <h3
        className="font-sans text-xs uppercase tracking-wider mb-3"
        style={{ color: "var(--space-text-muted, #7b8fb8)" }}
      >
        Sources
      </h3>
      <ol className="space-y-2.5">
        {sources.map((src) => (
          <li key={src.id} className="flex gap-2.5">
            <span
              className="font-mono text-[10px] mt-0.5 shrink-0 w-5 text-right"
              style={{ color: "var(--space-accent, #00d4ff)" }}
            >
              [{src.citationIndex}]
            </span>
            <div className="min-w-0">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans text-sm hover:underline transition-colors"
                style={{ color: "var(--space-text, #c8d6f0)" }}
              >
                {src.title}
                <ExternalLink className="h-3 w-3 shrink-0" style={{ color: "var(--space-text-faint, #4a5a7a)" }} />
              </a>
              {src.siteName && (
                <span
                  className="block font-mono text-[10px] mt-0.5"
                  style={{ color: "var(--space-text-muted, #7b8fb8)" }}
                >
                  {src.siteName}
                </span>
              )}
              {src.snippet && (
                <p
                  className="font-sans text-xs mt-1 leading-relaxed line-clamp-2"
                  style={{ color: "var(--space-text-faint, #4a5a7a)" }}
                >
                  {src.snippet}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
