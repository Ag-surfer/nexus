import { eq, desc, sql, and, asc } from "drizzle-orm";
import { db } from "../db/index";
import {
  grokpediaArticles,
  grokpediaSources,
  grokpediaBacklinks,
  type GrokpediaArticle,
  type NewGrokpediaArticle,
  type GrokpediaSource,
} from "../db/schema";

// ---------------------------------------------------------------------------
// Article CRUD
// ---------------------------------------------------------------------------

export function createArticle(data: NewGrokpediaArticle): GrokpediaArticle {
  db.insert(grokpediaArticles).values(data).run();
  return db
    .select()
    .from(grokpediaArticles)
    .where(eq(grokpediaArticles.id, data.id))
    .get()!;
}

export function getArticleBySlug(slug: string): GrokpediaArticle | null {
  const article = db
    .select()
    .from(grokpediaArticles)
    .where(eq(grokpediaArticles.slug, slug))
    .get();

  if (!article) return null;

  // Increment view count on read
  db.update(grokpediaArticles)
    .set({ viewCount: sql`${grokpediaArticles.viewCount} + 1` })
    .where(eq(grokpediaArticles.id, article.id))
    .run();

  return { ...article, viewCount: article.viewCount + 1 };
}

export function getArticleById(id: string): GrokpediaArticle | null {
  return (
    db.select().from(grokpediaArticles).where(eq(grokpediaArticles.id, id)).get() ?? null
  );
}

export interface ListArticlesOpts {
  domain?: string;
  status?: string;
  sort?: "recent" | "popular" | "confidence";
  limit?: number;
  offset?: number;
}

export function listArticles(opts: ListArticlesOpts = {}): GrokpediaArticle[] {
  const { domain, status, sort = "recent", limit = 20, offset = 0 } = opts;

  const conditions = [];
  if (domain) conditions.push(eq(grokpediaArticles.domain, domain));
  if (status) conditions.push(eq(grokpediaArticles.status, status));

  const orderCol =
    sort === "popular"
      ? desc(grokpediaArticles.viewCount)
      : sort === "confidence"
        ? desc(grokpediaArticles.confidence)
        : desc(grokpediaArticles.createdAt);

  return db
    .select()
    .from(grokpediaArticles)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderCol)
    .limit(limit)
    .offset(offset)
    .all();
}

export function updateArticle(
  id: string,
  data: Partial<NewGrokpediaArticle>,
): GrokpediaArticle {
  db.update(grokpediaArticles)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(grokpediaArticles.id, id))
    .run();

  return db
    .select()
    .from(grokpediaArticles)
    .where(eq(grokpediaArticles.id, id))
    .get()!;
}

export function deleteArticle(id: string): boolean {
  const result = db
    .delete(grokpediaArticles)
    .where(eq(grokpediaArticles.id, id))
    .run();
  return result.changes > 0;
}

export function getArticleCount(): number {
  const result = db
    .select({ count: sql<number>`count(*)` })
    .from(grokpediaArticles)
    .get();
  return result?.count ?? 0;
}

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

export interface SourceInput {
  url: string;
  title: string;
  siteName?: string;
  snippet?: string;
  sourceType: string;
  fetchedAt: string;
  citationIndex: number;
}

export function createSources(articleId: string, sources: SourceInput[]): void {
  if (sources.length === 0) return;
  const rows = sources.map((s) => ({ ...s, articleId }));
  db.insert(grokpediaSources).values(rows).run();

  // Keep sourceCount in sync
  db.update(grokpediaArticles)
    .set({ sourceCount: sources.length })
    .where(eq(grokpediaArticles.id, articleId))
    .run();
}

export function getSourcesByArticle(articleId: string): GrokpediaSource[] {
  return db
    .select()
    .from(grokpediaSources)
    .where(eq(grokpediaSources.articleId, articleId))
    .orderBy(asc(grokpediaSources.citationIndex))
    .all();
}

// ---------------------------------------------------------------------------
// Backlinks
// ---------------------------------------------------------------------------

export function createBacklink(
  fromArticleId: string,
  toArticleId: string,
  context?: string,
): void {
  // Avoid duplicates — silently ignore if the backlink already exists
  const existing = db
    .select({ id: grokpediaBacklinks.id })
    .from(grokpediaBacklinks)
    .where(
      and(
        eq(grokpediaBacklinks.fromArticleId, fromArticleId),
        eq(grokpediaBacklinks.toArticleId, toArticleId),
      ),
    )
    .get();

  if (existing) return;

  db.insert(grokpediaBacklinks)
    .values({ fromArticleId, toArticleId, context })
    .run();
}

/** Articles that this article links TO (outbound links). */
export function getBacklinksFrom(articleId: string): GrokpediaArticle[] {
  const rows = db
    .select({ toArticleId: grokpediaBacklinks.toArticleId })
    .from(grokpediaBacklinks)
    .where(eq(grokpediaBacklinks.fromArticleId, articleId))
    .all();

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.toArticleId);
  return db
    .select()
    .from(grokpediaArticles)
    .where(sql`${grokpediaArticles.id} IN ${ids}`)
    .all();
}

/** Articles that link TO this article (inbound links). */
export function getBacklinksTo(articleId: string): GrokpediaArticle[] {
  const rows = db
    .select({ fromArticleId: grokpediaBacklinks.fromArticleId })
    .from(grokpediaBacklinks)
    .where(eq(grokpediaBacklinks.toArticleId, articleId))
    .all();

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.fromArticleId);
  return db
    .select()
    .from(grokpediaArticles)
    .where(sql`${grokpediaArticles.id} IN ${ids}`)
    .all();
}

// ---------------------------------------------------------------------------
// Knowledge Graph
// ---------------------------------------------------------------------------

export interface GraphNode {
  id: string;
  slug: string;
  title: string;
  domain: string | null;
}

export interface GraphEdge {
  from: string;
  to: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export function getGraphData(): GraphData {
  const nodes = db
    .select({
      id: grokpediaArticles.id,
      slug: grokpediaArticles.slug,
      title: grokpediaArticles.title,
      domain: grokpediaArticles.domain,
    })
    .from(grokpediaArticles)
    .where(eq(grokpediaArticles.status, "published"))
    .all();

  const edgeRows = db
    .select({
      from: grokpediaBacklinks.fromArticleId,
      to: grokpediaBacklinks.toArticleId,
    })
    .from(grokpediaBacklinks)
    .all();

  return { nodes, edges: edgeRows };
}
