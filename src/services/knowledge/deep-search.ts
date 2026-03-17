/**
 * Deep Search Service
 *
 * Crawls multiple public web sources (Reddit, Hacker News, Stack Overflow, DEV.to)
 * and synthesizes results for the HERMES research agent.
 *
 * All APIs used are public and require no authentication.
 * Results are cached for 24 hours in SQLite.
 *
 * Deterministic service — no AI calls, just HTTP fetches + parsing.
 */

import { db } from "@/services/db";
import { sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SearchSource {
  name: string;
  type: "reddit" | "hackernews" | "stackoverflow" | "devto" | "web";
  url: string;
  title: string;
  snippet: string;
  score?: number;
  date?: string;
}

export interface DeepSearchResult {
  query: string;
  sources: SearchSource[];
  totalFound: number;
  searchDuration: number;
}

// ---------------------------------------------------------------------------
// Cache (24-hour TTL, stored in the same knowledge_cache table)
// ---------------------------------------------------------------------------

const CACHE_HOURS = 24;
const FETCH_TIMEOUT = 10_000;

function ensureCacheTable(): void {
  db.run(sql`CREATE TABLE IF NOT EXISTS knowledge_cache (
    url TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    title TEXT,
    source TEXT NOT NULL,
    fetched_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  )`);
}

function getCached(key: string): DeepSearchResult | null {
  ensureCacheTable();
  try {
    const rows = db.all(
      sql`SELECT content FROM knowledge_cache WHERE url = ${key} AND expires_at > ${new Date().toISOString()}`,
    );
    if (rows.length > 0) {
      const row = rows[0] as { content: string };
      return JSON.parse(row.content) as DeepSearchResult;
    }
  } catch {
    // cache miss
  }
  return null;
}

function setCache(key: string, result: DeepSearchResult): void {
  ensureCacheTable();
  const now = new Date();
  const expires = new Date(now.getTime() + CACHE_HOURS * 60 * 60 * 1000);
  db.run(sql`INSERT OR REPLACE INTO knowledge_cache (url, content, title, source, fetched_at, expires_at)
    VALUES (${key}, ${JSON.stringify(result)}, ${"deep-search"}, ${"deep-search"}, ${now.toISOString()}, ${expires.toISOString()})`);
}

// ---------------------------------------------------------------------------
// Fetch helper (10s timeout, user-agent header)
// ---------------------------------------------------------------------------

async function fetchWithTimeout(url: string, headers?: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  try {
    return await fetch(url, {
      headers: {
        "User-Agent": "NEXUS-Deep-Search/1.0",
        Accept: "application/json",
        ...headers,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Reddit (public JSON API — no auth needed)
// ---------------------------------------------------------------------------

interface RedditChild {
  data: {
    title: string;
    url: string;
    selftext: string;
    score: number;
    subreddit: string;
    permalink: string;
    created_utc: number;
  };
}

export async function searchReddit(query: string): Promise<SearchSource[]> {
  try {
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&limit=5&sort=relevance&t=year`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];

    const data = (await res.json()) as { data: { children: RedditChild[] } };
    return (data.data?.children ?? []).map((child) => {
      const d = child.data;
      return {
        name: `r/${d.subreddit}`,
        type: "reddit" as const,
        url: `https://www.reddit.com${d.permalink}`,
        title: d.title,
        snippet: d.selftext ? d.selftext.slice(0, 300) : d.title,
        score: d.score,
        date: new Date(d.created_utc * 1000).toISOString(),
      };
    });
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Hacker News (Algolia public API)
// ---------------------------------------------------------------------------

interface HNHit {
  title: string;
  url: string | null;
  objectID: string;
  points: number;
  created_at: string;
  story_text: string | null;
}

export async function searchHackerNews(query: string): Promise<SearchSource[]> {
  try {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=5`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];

    const data = (await res.json()) as { hits: HNHit[] };
    return (data.hits ?? []).map((hit) => ({
      name: "Hacker News",
      type: "hackernews" as const,
      url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      title: hit.title,
      snippet: hit.story_text ? hit.story_text.slice(0, 300) : hit.title,
      score: hit.points,
      date: hit.created_at,
    }));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Stack Overflow (public API — no auth needed for low-volume)
// ---------------------------------------------------------------------------

interface SOItem {
  title: string;
  link: string;
  score: number;
  answer_count: number;
  body_markdown?: string;
  creation_date: number;
}

export async function searchStackOverflow(query: string): Promise<SearchSource[]> {
  try {
    const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=votes&q=${encodeURIComponent(query)}&site=stackoverflow&pagesize=5&filter=withbody`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];

    const data = (await res.json()) as { items: SOItem[] };
    return (data.items ?? []).map((item) => ({
      name: "Stack Overflow",
      type: "stackoverflow" as const,
      url: item.link,
      title: item.title,
      snippet: item.body_markdown
        ? item.body_markdown.replace(/<[^>]+>/g, "").slice(0, 300)
        : `${item.answer_count} answers`,
      score: item.score,
      date: new Date(item.creation_date * 1000).toISOString(),
    }));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// DEV.to (public API)
// ---------------------------------------------------------------------------

interface DevToArticle {
  title: string;
  url: string;
  description: string;
  positive_reactions_count: number;
  published_at: string;
  user: { username: string };
}

export async function searchDevTo(query: string): Promise<SearchSource[]> {
  try {
    // DEV.to tag search works best with single-word tags; fall back to general search
    const tag = query.toLowerCase().replace(/\s+/g, "");
    const url = `https://dev.to/api/articles?per_page=5&tag=${encodeURIComponent(tag)}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];

    const data = (await res.json()) as DevToArticle[];
    return (data ?? []).map((article) => ({
      name: `DEV.to @${article.user.username}`,
      type: "devto" as const,
      url: article.url,
      title: article.title,
      snippet: article.description || article.title,
      score: article.positive_reactions_count,
      date: article.published_at,
    }));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Deep Search — orchestrates all sources in parallel
// ---------------------------------------------------------------------------

type SourceType = "reddit" | "hackernews" | "stackoverflow" | "devto";
const ALL_SOURCES: SourceType[] = ["reddit", "hackernews", "stackoverflow", "devto"];

const SOURCE_FN: Record<SourceType, (q: string) => Promise<SearchSource[]>> = {
  reddit: searchReddit,
  hackernews: searchHackerNews,
  stackoverflow: searchStackOverflow,
  devto: searchDevTo,
};

export async function deepSearch(
  query: string,
  sources?: string[],
): Promise<DeepSearchResult> {
  const cacheKey = `deep-search:${query}:${(sources ?? ALL_SOURCES).sort().join(",")}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const startTime = Date.now();
  const activeSources = (sources ?? ALL_SOURCES).filter(
    (s): s is SourceType => s in SOURCE_FN,
  );

  const results = await Promise.allSettled(
    activeSources.map((source) => SOURCE_FN[source](query)),
  );

  const allSources: SearchSource[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      allSources.push(...result.value);
    }
    // Graceful degradation — failed sources are silently skipped
  }

  // Sort by score (descending), then by date (most recent first)
  allSources.sort((a, b) => {
    const scoreA = a.score ?? 0;
    const scoreB = b.score ?? 0;
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (a.date && b.date) return new Date(b.date).getTime() - new Date(a.date).getTime();
    return 0;
  });

  const searchResult: DeepSearchResult = {
    query,
    sources: allSources,
    totalFound: allSources.length,
    searchDuration: Date.now() - startTime,
  };

  // Cache for 24 hours
  setCache(cacheKey, searchResult);

  return searchResult;
}
