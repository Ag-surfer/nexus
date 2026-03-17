"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, GitBranch, Telescope } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArticleCard } from "./article-card";
import { ArticleSearch } from "./article-search";
import { ArticleReader } from "./article-reader";
import { KnowledgeGraph } from "./knowledge-graph";
import { GenerateDialog } from "./generate-dialog";

interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  domain: string;
  confidence: number;
  sourceCount: number;
  viewCount: number;
  tags: string[];
  updatedAt: string;
}

interface ArticleDetail extends ArticleSummary {
  content: string;
  sources: {
    id: string;
    url: string;
    title: string;
    siteName: string | null;
    snippet: string | null;
    citationIndex: number;
  }[];
  referencedBy: { slug: string; title: string; domain: string }[];
  references: { slug: string; title: string; domain: string }[];
}

interface GraphData {
  nodes: { id: string; slug: string; title: string; domain: string }[];
  edges: { from: string; to: string }[];
}

interface GrokpediaViewProps {
  articles: ArticleSummary[];
  graph: GraphData;
  className?: string;
}

type DomainFilter = "all" | "cs" | "infrastructure" | "security" | "ai-ml";
type ViewMode = { mode: "welcome" } | { mode: "article"; slug: string } | { mode: "graph" };

const DOMAIN_TABS: { id: DomainFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "cs", label: "CS" },
  { id: "infrastructure", label: "Infra" },
  { id: "security", label: "Security" },
  { id: "ai-ml", label: "AI/ML" },
];

const SPACE_SURFACE = "var(--space-surface, rgba(15,20,50,0.85))";
const SPACE_BORDER = "var(--space-border, rgba(100,140,255,0.12))";
const SPACE_TEXT = "var(--space-text, #c8d6f0)";
const SPACE_MUTED = "var(--space-text-muted, #7b8fb8)";
const SPACE_FAINT = "var(--space-text-faint, #4a5a7a)";
const SPACE_ACCENT = "var(--space-accent, #00d4ff)";

export function GrokpediaView({ articles: initialArticles, graph: initialGraph, className }: GrokpediaViewProps) {
  const [articles, setArticles] = useState(initialArticles);
  const [graph, setGraph] = useState(initialGraph);
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>({ mode: "welcome" });
  const [loadedArticle, setLoadedArticle] = useState<ArticleDetail | null>(null);
  const [loadingArticle, setLoadingArticle] = useState(false);

  const filtered = useMemo(() => {
    if (domainFilter === "all") return articles;
    return articles.filter((a) => a.domain === domainFilter);
  }, [articles, domainFilter]);

  const loadArticle = useCallback(async (slug: string) => {
    setViewMode({ mode: "article", slug });
    setLoadingArticle(true);
    try {
      const res = await fetch(`/api/grokpedia/${slug}`);
      if (res.ok) {
        const data = await res.json() as ArticleDetail;
        setLoadedArticle(data);
      }
    } finally {
      setLoadingArticle(false);
    }
  }, []);

  const handleArticleReady = useCallback(async (slug: string) => {
    // Refresh article list
    try {
      const res = await fetch("/api/grokpedia");
      if (res.ok) {
        const data = await res.json() as { articles: ArticleSummary[]; graph: GraphData };
        setArticles(data.articles ?? []);
        setGraph(data.graph ?? graph);
      }
    } catch {/* ignore */}
    await loadArticle(slug);
  }, [loadArticle, graph]);

  const handleSearchSelect = useCallback((slug: string) => {
    loadArticle(slug);
  }, [loadArticle]);

  const activeSlug = viewMode.mode === "article" ? viewMode.slug : null;

  return (
    <>
      <GenerateDialog onArticleReady={handleArticleReady} />

      <div className={cn("flex h-[calc(100vh-8rem)] gap-4", className)}>
        {/* ── Left sidebar ─────────────────────────────────────────── */}
        <motion.aside
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-72 shrink-0 flex flex-col rounded-2xl overflow-hidden galactic-card"
        >
          {/* Header actions */}
          <div className="px-3 py-3 space-y-2.5" style={{ borderBottom: `1px solid ${SPACE_BORDER}` }}>
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs uppercase tracking-wider" style={{ color: SPACE_MUTED }}>
                Articles ({filtered.length})
              </span>
              <button
                type="button"
                onClick={() => document.dispatchEvent(new CustomEvent("open-grokpedia-generate"))}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-sans text-xs font-medium transition-colors"
                style={{ background: "rgba(0,212,255,0.08)", border: `1px solid rgba(0,212,255,0.2)`, color: SPACE_ACCENT }}
              >
                <Plus className="h-3 w-3" />
                Generate
              </button>
            </div>

            {/* Search */}
            <ArticleSearch onSelect={handleSearchSelect} />

            {/* Domain filters */}
            <div className="flex gap-1 flex-wrap">
              {DOMAIN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDomainFilter(tab.id)}
                  className="px-2 py-0.5 rounded-md font-sans text-[10px] font-medium transition-colors"
                  style={{
                    background: domainFilter === tab.id ? "rgba(0,212,255,0.12)" : "transparent",
                    border: `1px solid ${domainFilter === tab.id ? "rgba(0,212,255,0.25)" : "rgba(100,140,255,0.1)"}`,
                    color: domainFilter === tab.id ? SPACE_ACCENT : SPACE_FAINT,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Article list */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <Telescope className="h-10 w-10 mb-3" style={{ color: "rgba(0,212,255,0.2)" }} />
                <p className="font-sans text-sm" style={{ color: SPACE_MUTED }}>
                  The cosmos is quiet
                </p>
                <p className="font-sans text-xs mt-1" style={{ color: SPACE_FAINT }}>
                  Generate your first article to begin
                </p>
              </div>
            ) : (
              filtered.map((article) => (
                <ArticleCard
                  key={article.slug}
                  {...article}
                  isActive={activeSlug === article.slug}
                  onClick={() => loadArticle(article.slug)}
                />
              ))
            )}
          </div>

          {/* Graph toggle */}
          <div className="px-3 py-3" style={{ borderTop: `1px solid ${SPACE_BORDER}` }}>
            <button
              type="button"
              onClick={() => setViewMode(viewMode.mode === "graph" ? { mode: "welcome" } : { mode: "graph" })}
              className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-xl font-sans text-sm transition-colors")}
              style={{
                background: viewMode.mode === "graph" ? "rgba(168,85,247,0.1)" : "transparent",
                border: `1px solid ${viewMode.mode === "graph" ? "rgba(168,85,247,0.25)" : "rgba(100,140,255,0.1)"}`,
                color: viewMode.mode === "graph" ? "#a855f7" : SPACE_MUTED,
              }}
            >
              <GitBranch className="h-4 w-4" />
              Knowledge Graph
            </button>
          </div>
        </motion.aside>

        {/* ── Right content pane ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex-1 rounded-2xl overflow-hidden galactic-card flex flex-col"
        >
          <AnimatePresence mode="wait">
            {/* Welcome state */}
            {viewMode.mode === "welcome" && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center px-8"
              >
                <div className="mb-5" style={{ color: "rgba(0,212,255,0.25)" }}>
                  <svg viewBox="0 0 64 64" fill="none" className="w-20 h-20 mx-auto">
                    <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 4" />
                    <circle cx="32" cy="32" r="16" stroke="currentColor" strokeWidth="1" opacity="0.5" />
                    <circle cx="32" cy="32" r="4" fill="currentColor" />
                    <circle cx="52" cy="18" r="2.5" fill="currentColor" opacity="0.6" />
                    <circle cx="14" cy="46" r="2" fill="currentColor" opacity="0.4" />
                    <circle cx="48" cy="48" r="1.5" fill="currentColor" opacity="0.5" />
                    <circle cx="18" cy="20" r="1.5" fill="currentColor" opacity="0.35" />
                    <line x1="32" y1="8" x2="32" y2="16" stroke="currentColor" strokeWidth="1" />
                    <line x1="56" y1="32" x2="48" y2="32" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </div>
                <h2 className="font-serif text-2xl font-bold mb-2" style={{ color: SPACE_TEXT }}>
                  Your knowledge cosmos
                </h2>
                <p className="font-sans text-sm max-w-xs mb-6" style={{ color: SPACE_MUTED }}>
                  Select an article from the sidebar, or generate a new one to begin exploring your personal encyclopedia.
                </p>
                <button
                  type="button"
                  onClick={() => document.dispatchEvent(new CustomEvent("open-grokpedia-generate"))}
                  className="px-5 py-2.5 rounded-xl font-sans text-sm font-medium transition-all"
                  style={{
                    background: "rgba(0,212,255,0.1)",
                    border: `1px solid rgba(0,212,255,0.3)`,
                    color: SPACE_ACCENT,
                  }}
                >
                  Generate First Article
                </button>
              </motion.div>
            )}

            {/* Graph mode */}
            {viewMode.mode === "graph" && (
              <motion.div
                key="graph"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 p-4"
              >
                <p className="font-sans text-xs uppercase tracking-wider mb-3" style={{ color: SPACE_MUTED }}>
                  Knowledge constellation — {graph.nodes.length} articles, {graph.edges.length} connections
                </p>
                <KnowledgeGraph
                  nodes={graph.nodes}
                  edges={graph.edges}
                  className="w-full"
                  style={{ height: "calc(100% - 2rem)" } as React.CSSProperties}
                />
              </motion.div>
            )}

            {/* Article view */}
            {viewMode.mode === "article" && (
              <motion.div
                key={`article-${viewMode.slug}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-y-auto p-5 md:p-6"
              >
                {loadingArticle ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-7 w-3/4 rounded-xl" style={{ background: "rgba(100,140,255,0.08)" }} />
                    <div className="h-4 w-1/2 rounded-lg" style={{ background: "rgba(100,140,255,0.06)" }} />
                    <div className="h-20 w-full rounded-xl" style={{ background: "rgba(100,140,255,0.06)" }} />
                    {[80, 95, 70, 85].map((w, i) => (
                      <div key={i} className="h-3 rounded-lg" style={{ width: `${w}%`, background: "rgba(100,140,255,0.05)" }} />
                    ))}
                  </div>
                ) : loadedArticle ? (
                  <ArticleReader
                    article={loadedArticle}
                    onRegenerate={(slug) => loadArticle(slug)}
                  />
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
