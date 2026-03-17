import { Metadata } from "next";
import { GrokpediaLayout } from "@/components/grokpedia/grokpedia-layout";
import { GrokpediaView } from "@/components/grokpedia/grokpedia-view";

export const metadata: Metadata = {
  title: "Grokpedia — NEXUS",
  description: "Your personal knowledge cosmos — a curated encyclopedia of programming concepts.",
};

type ArticleSummary = {
  id: string; slug: string; title: string; summary: string;
  domain: string; confidence: number; sourceCount: number;
  viewCount: number; tags: string[]; updatedAt: string;
};

type GraphData = {
  nodes: { id: string; slug: string; title: string; domain: string }[];
  edges: { from: string; to: string }[];
};

async function fetchGrokpediaData(): Promise<{ articles: ArticleSummary[]; graph: GraphData }> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const empty: { articles: ArticleSummary[]; graph: GraphData } = {
    articles: [],
    graph: { nodes: [], edges: [] },
  };

  try {
    const [articlesRes, graphRes] = await Promise.allSettled([
      fetch(`${base}/api/grokpedia`, { cache: "no-store" }),
      fetch(`${base}/api/grokpedia/graph`, { cache: "no-store" }),
    ]);

    const articles: ArticleSummary[] =
      articlesRes.status === "fulfilled" && articlesRes.value.ok
        ? ((await articlesRes.value.json()) as { articles: ArticleSummary[] }).articles ?? []
        : [];

    const graph: GraphData =
      graphRes.status === "fulfilled" && graphRes.value.ok
        ? (await graphRes.value.json()) as GraphData
        : { nodes: [], edges: [] };

    return { articles, graph };
  } catch {
    return empty;
  }
}

export default async function GrokpediaPage() {
  const { articles, graph } = await fetchGrokpediaData();

  return (
    <GrokpediaLayout>
      <GrokpediaView articles={articles} graph={graph} />
    </GrokpediaLayout>
  );
}
