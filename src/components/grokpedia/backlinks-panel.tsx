import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface LinkedArticle {
  slug: string;
  title: string;
  domain: string;
}

interface BacklinksPanelProps {
  referencedBy: LinkedArticle[];
  references: LinkedArticle[];
  className?: string;
}

const DOMAIN_COLOR: Record<string, string> = {
  cs: "#f59e0b",
  infrastructure: "#00d4ff",
  security: "#f87171",
  "ai-ml": "#a855f7",
};

function ArticleLink({ slug, title, domain }: LinkedArticle) {
  const color = DOMAIN_COLOR[domain] ?? "#7b8fb8";
  return (
    <Link
      href={`/grokpedia/${slug}`}
      className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors"
      style={{ color: "var(--space-text, #c8d6f0)" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--space-surface-hover, rgba(20,28,65,0.9))";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: color }}
      />
      <span className="font-sans text-sm truncate">{title}</span>
    </Link>
  );
}

export function BacklinksPanel({ referencedBy, references, className }: BacklinksPanelProps) {
  if (!referencedBy.length && !references.length) return null;

  return (
    <section
      className={className}
      style={{ borderTop: "1px solid var(--space-border, rgba(100,140,255,0.12))", paddingTop: "1.25rem" }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {referencedBy.length > 0 && (
          <div>
            <h3
              className="font-sans text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5"
              style={{ color: "var(--space-text-muted, #7b8fb8)" }}
            >
              <ArrowDownLeft className="h-3 w-3" />
              Referenced by ({referencedBy.length})
            </h3>
            <div className="space-y-0.5">
              {referencedBy.map((a) => (
                <ArticleLink key={a.slug} {...a} />
              ))}
            </div>
          </div>
        )}

        {references.length > 0 && (
          <div>
            <h3
              className="font-sans text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5"
              style={{ color: "var(--space-text-muted, #7b8fb8)" }}
            >
              <ArrowUpRight className="h-3 w-3" />
              References ({references.length})
            </h3>
            <div className="space-y-0.5">
              {references.map((a) => (
                <ArticleLink key={a.slug} {...a} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
