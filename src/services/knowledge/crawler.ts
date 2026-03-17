/**
 * Knowledge Crawler Service
 *
 * Fetches documentation and code examples from GitHub and web sources.
 * Used by LEONARDO agent for research_concept action.
 * Results are cached for 7 days in SQLite.
 *
 * Deterministic service — no AI calls, just HTTP fetches + parsing.
 */

import { db } from "@/services/db";
import { sql } from "drizzle-orm";

// Simple cache table — created on first use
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

interface CrawlResult {
  url: string;
  title: string;
  content: string;
  source: "github" | "web";
  cached: boolean;
}

interface GitHubSearchResult {
  name: string;
  path: string;
  html_url: string;
  repository: { full_name: string; description: string | null };
}

interface GitHubReadmeResult {
  content: string;
  encoding: string;
}

const CACHE_DAYS = 7;
const FETCH_TIMEOUT = 10000;

/**
 * Check cache for a URL.
 */
function getCached(url: string): CrawlResult | null {
  ensureCacheTable();
  // Use raw query for the cache table since it's not in the Drizzle schema
  try {
    const stmt = db.all(sql`SELECT url, content, title, source FROM knowledge_cache WHERE url = ${url} AND expires_at > ${new Date().toISOString()}`);
    if (stmt.length > 0) {
      const r = stmt[0] as { url: string; content: string; title: string; source: string };
      return { url: r.url, title: r.title, content: r.content, source: r.source as "github" | "web", cached: true };
    }
  } catch {
    // Cache miss
  }
  return null;
}

/**
 * Store result in cache.
 */
function setCache(result: CrawlResult): void {
  ensureCacheTable();
  const now = new Date();
  const expires = new Date(now.getTime() + CACHE_DAYS * 24 * 60 * 60 * 1000);
  db.run(sql`INSERT OR REPLACE INTO knowledge_cache (url, content, title, source, fetched_at, expires_at)
    VALUES (${result.url}, ${result.content}, ${result.title}, ${result.source}, ${now.toISOString()}, ${expires.toISOString()})`);
}

/**
 * Fetch with timeout.
 */
async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  try {
    const headers: Record<string, string> = {
      "Accept": "application/json",
      "User-Agent": "NEXUS-Knowledge-Crawler/1.0",
      ...(options.headers as Record<string, string> ?? {}),
    };
    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
    }
    return await fetch(url, { ...options, headers, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Search GitHub for code/docs related to a topic.
 */
export async function searchGitHub(query: string, language?: string): Promise<CrawlResult[]> {
  const cacheKey = `github-search:${query}:${language ?? "any"}`;
  const cached = getCached(cacheKey);
  if (cached) return [cached];

  try {
    const langFilter = language ? `+language:${language}` : "";
    const url = `https://api.github.com/search/code?q=${encodeURIComponent(query)}${langFilter}&per_page=5&sort=score`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];

    const data = await res.json() as { items: GitHubSearchResult[] };
    const results: CrawlResult[] = (data.items ?? []).slice(0, 5).map((item) => ({
      url: item.html_url,
      title: `${item.repository.full_name}/${item.path}`,
      content: item.repository.description ?? `Code file: ${item.name}`,
      source: "github" as const,
      cached: false,
    }));

    if (results.length > 0) {
      const combined: CrawlResult = {
        url: cacheKey,
        title: `GitHub: ${query}`,
        content: results.map((r) => `- [${r.title}](${r.url}): ${r.content}`).join("\n"),
        source: "github",
        cached: false,
      };
      setCache(combined);
    }

    return results;
  } catch {
    return [];
  }
}

/**
 * Fetch a GitHub repository's README.
 */
export async function fetchGitHubReadme(owner: string, repo: string): Promise<CrawlResult | null> {
  const cacheKey = `github-readme:${owner}/${repo}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://api.github.com/repos/${owner}/${repo}/readme`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;

    const data = await res.json() as GitHubReadmeResult;
    const content = Buffer.from(data.content, data.encoding as BufferEncoding).toString("utf-8");

    const result: CrawlResult = {
      url: `https://github.com/${owner}/${repo}`,
      title: `${owner}/${repo} README`,
      content: content.slice(0, 4000), // Cap at 4K chars
      source: "github",
      cached: false,
    };
    setCache(result);
    return result;
  } catch {
    return null;
  }
}

/**
 * Fetch and extract text from a web page (basic HTML→text).
 */
export async function fetchWebPage(url: string): Promise<CrawlResult | null> {
  const cached = getCached(url);
  if (cached) return cached;

  try {
    const res = await fetchWithTimeout(url, {
      headers: { "Accept": "text/html,text/plain" },
    });
    if (!res.ok) return null;

    const html = await res.text();

    // Basic HTML → text extraction
    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? url;
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 4000);

    const result: CrawlResult = { url, title, content: text, source: "web", cached: false };
    setCache(result);
    return result;
  } catch {
    return null;
  }
}

/**
 * Research a concept — searches GitHub and returns relevant results.
 * This is the main entry point used by LEONARDO.
 */
export async function researchConcept(concept: string, domain?: string): Promise<{
  results: CrawlResult[];
  summary: string;
}> {
  const searchQuery = domain ? `${concept} ${domain}` : concept;
  const results = await searchGitHub(searchQuery);

  const summary = results.length > 0
    ? `Found ${results.length} relevant resources for "${concept}":\n${results.map((r) => `- ${r.title}`).join("\n")}`
    : `No GitHub results found for "${concept}". Try a more specific query.`;

  return { results, summary };
}

/**
 * Clear expired cache entries.
 */
export function clearExpiredCache(): number {
  ensureCacheTable();
  const result = db.run(sql`DELETE FROM knowledge_cache WHERE expires_at <= ${new Date().toISOString()}`);
  return result.changes;
}
