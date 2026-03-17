import { Metadata } from "next";
import { notFound } from "next/navigation";
import { GrokpediaLayout } from "@/components/grokpedia/grokpedia-layout";
import { ArticleReader } from "@/components/grokpedia/article-reader";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function fetchArticle(slug: string) {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const res = await fetch(`${base}/api/grokpedia/${slug}`, { cache: "no-store" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json() as Promise<{
      id: string; slug: string; title: string; summary: string; content: string;
      domain: string; confidence: number; sourceCount: number; viewCount: number;
      tags: string[]; updatedAt: string;
      sources: { id: string; url: string; title: string; siteName: string | null; snippet: string | null; citationIndex: number }[];
      referencedBy: { slug: string; title: string; domain: string }[];
      references: { slug: string; title: string; domain: string }[];
    }>;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) return { title: "Article Not Found — Grokpedia" };
  return {
    title: `${article.title} — Grokpedia`,
    description: article.summary,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) notFound();

  return (
    <GrokpediaLayout>
      <div className="max-w-3xl mx-auto py-4">
        <ArticleReader article={article} />
      </div>
    </GrokpediaLayout>
  );
}
