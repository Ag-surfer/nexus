"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Eye, BookOpen, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseMarkdown } from "@/lib/markdown";
import { CitationPanel } from "./citation-panel";
import { BacklinksPanel } from "./backlinks-panel";

interface Source {
  id: string;
  url: string;
  title: string;
  siteName: string | null;
  snippet: string | null;
  citationIndex: number;
}

interface LinkedArticle {
  slug: string;
  title: string;
  domain: string;
}

interface ArticleData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  domain: string;
  confidence: number;
  sourceCount: number;
  viewCount: number;
  tags: string[];
  updatedAt: string;
  sources: Source[];
  referencedBy: LinkedArticle[];
  references: LinkedArticle[];
}

interface ArticleReaderProps {
  article: ArticleData;
  onRegenerate?: (slug: string) => void;
  className?: string;
}

const DOMAIN_BADGE: Record<string, string> = {
  cs: "text-[#f59e0b] bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.25)]",
  infrastructure: "text-[#00d4ff] bg-[rgba(0,212,255,0.1)] border-[rgba(0,212,255,0.2)]",
  security: "text-[#f87171] bg-[rgba(248,113,113,0.1)] border-[rgba(248,113,113,0.2)]",
  "ai-ml": "text-[#a855f7] bg-[rgba(168,85,247,0.1)] border-[rgba(168,85,247,0.2)]",
};
const DOMAIN_LABEL: Record<string, string> = {
  cs: "CS",
  infrastructure: "Infrastructure",
  security: "Security",
  "ai-ml": "AI / ML",
};

function parseGrokContent(content: string): React.ReactNode {
  // Pre-process: replace [[wikilinks]] with markdown links before handing to parseMarkdown
  const withLinks = content.replace(/\[\[([^\]]+)\]\]/g, (_, title: string) => {
    const slug = title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    return `[${title}](/grokpedia/${slug})`;
  });
  // Replace citation markers [1] with superscript anchors
  const withCitations = withLinks.replace(/\[(\d+)\]/g, (_, n: string) => `[↑${n}](#citations)`);
  return parseMarkdown(withCitations);
}

export function ArticleReader({ article, onRegenerate, className }: ArticleReaderProps) {
  const [regenerating, setRegenerating] = useState(false);
  const badgeCls = DOMAIN_BADGE[article.domain] ?? DOMAIN_BADGE.cs;
  const domainLabel = DOMAIN_LABEL[article.domain] ?? article.domain;

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      await fetch("/api/grokpedia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: article.title, domain: article.domain, force: true }),
      });
      onRegenerate?.(article.slug);
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn("space-y-6", className)}
    >
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h1
            className="font-serif text-2xl font-bold leading-tight"
            style={{ color: "var(--space-text, #c8d6f0)" }}
          >
            {article.title}
          </h1>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans transition-colors disabled:opacity-50"
            style={{
              border: "1px solid var(--space-border-accent, rgba(0,212,255,0.25))",
              color: "var(--space-accent, #00d4ff)",
            }}
            title="Regenerate article"
          >
            <RefreshCw className={cn("h-3 w-3", regenerating && "animate-spin")} />
            <span className="hidden sm:inline">Regenerate</span>
          </button>
        </div>

        {/* Metadata row */}
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("font-mono text-[9px] uppercase px-2 py-0.5 rounded border", badgeCls)}>
            {domainLabel}
          </span>
          <div
            className="flex items-center gap-1 font-mono text-xs"
            style={{ color: "var(--space-accent, #00d4ff)" }}
          >
            <Star className="h-3 w-3" />
            {article.confidence}% confident
          </div>
          <div
            className="flex items-center gap-1 font-mono text-xs"
            style={{ color: "var(--space-text-muted, #7b8fb8)" }}
          >
            <BookOpen className="h-3 w-3" />
            {article.sourceCount} sources
          </div>
          <div
            className="flex items-center gap-1 font-mono text-xs"
            style={{ color: "var(--space-text-muted, #7b8fb8)" }}
          >
            <Eye className="h-3 w-3" />
            {article.viewCount} views
          </div>
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[10px] px-2 py-0.5 rounded"
                style={{
                  color: "var(--space-text-faint, #4a5a7a)",
                  background: "rgba(100,140,255,0.06)",
                  border: "1px solid rgba(100,140,255,0.12)",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary blockquote */}
      <blockquote
        className="pl-4 py-2 pr-3 rounded-r-xl font-sans text-sm italic leading-relaxed"
        style={{
          borderLeft: "3px solid var(--space-accent-2, #a855f7)",
          background: "rgba(168,85,247,0.05)",
          color: "var(--space-text-muted, #7b8fb8)",
        }}
      >
        {article.summary}
      </blockquote>

      {/* Content — rendered markdown */}
      <div
        className="prose-garden space-y-1"
        style={{ color: "var(--space-text-muted, #7b8fb8)" }}
      >
        {parseGrokContent(article.content)}
      </div>

      {/* Citation & backlinks panels */}
      <div className="space-y-6 pt-2">
        <CitationPanel sources={article.sources} />
        <BacklinksPanel referencedBy={article.referencedBy} references={article.references} />
      </div>
    </motion.article>
  );
}
