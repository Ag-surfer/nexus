/**
 * Full-Text Search for Grokpedia articles using SQLite FTS5.
 *
 * Creates a virtual FTS5 table backed by grokpedia_articles and keeps it
 * in sync via INSERT/UPDATE/DELETE triggers. The table is created lazily on
 * first use so the service stays compatible with the initial schema push.
 */

import { db } from "../db/index";
import { sql } from "drizzle-orm";

let ftsReady = false;

export function ensureFTS(): void {
  if (ftsReady) return;

  // FTS5 virtual table
  db.run(sql`CREATE VIRTUAL TABLE IF NOT EXISTS grokpedia_fts
    USING fts5(
      id UNINDEXED,
      slug UNINDEXED,
      title,
      summary,
      content,
      domain UNINDEXED,
      confidence UNINDEXED,
      content='grokpedia_articles',
      content_rowid='rowid'
    )`);

  // Keep FTS in sync with the base table via triggers
  db.run(sql`CREATE TRIGGER IF NOT EXISTS grokpedia_fts_ai
    AFTER INSERT ON grokpedia_articles BEGIN
      INSERT INTO grokpedia_fts(rowid, id, slug, title, summary, content, domain, confidence)
      VALUES (new.rowid, new.id, new.slug, new.title, new.summary, new.content, new.domain, new.confidence);
    END`);

  db.run(sql`CREATE TRIGGER IF NOT EXISTS grokpedia_fts_ad
    AFTER DELETE ON grokpedia_articles BEGIN
      INSERT INTO grokpedia_fts(grokpedia_fts, rowid, id, slug, title, summary, content, domain, confidence)
      VALUES ('delete', old.rowid, old.id, old.slug, old.title, old.summary, old.content, old.domain, old.confidence);
    END`);

  db.run(sql`CREATE TRIGGER IF NOT EXISTS grokpedia_fts_au
    AFTER UPDATE ON grokpedia_articles BEGIN
      INSERT INTO grokpedia_fts(grokpedia_fts, rowid, id, slug, title, summary, content, domain, confidence)
      VALUES ('delete', old.rowid, old.id, old.slug, old.title, old.summary, old.content, old.domain, old.confidence);
      INSERT INTO grokpedia_fts(rowid, id, slug, title, summary, content, domain, confidence)
      VALUES (new.rowid, new.id, new.slug, new.title, new.summary, new.content, new.domain, new.confidence);
    END`);

  ftsReady = true;
}

export interface FTSResult {
  id: string;
  slug: string;
  title: string;
  snippet: string;
  domain: string | null;
  confidence: number;
}

export function fullTextSearch(query: string, limit = 20): FTSResult[] {
  ensureFTS();

  // Escape FTS5 special characters in user input
  const safeQuery = query.replace(/["']/g, "");

  try {
    const rows = db.all(
      sql`SELECT
            id,
            slug,
            highlight(grokpedia_fts, 2, '<mark>', '</mark>') AS title,
            snippet(grokpedia_fts, 4, '<mark>', '</mark>', '…', 32) AS snippet,
            domain,
            confidence
          FROM grokpedia_fts
          WHERE grokpedia_fts MATCH ${safeQuery}
          ORDER BY rank
          LIMIT ${limit}`,
    ) as FTSResult[];

    return rows;
  } catch {
    // FTS5 query syntax errors (unbalanced quotes, etc.) — return empty
    return [];
  }
}

/**
 * Rebuild the FTS index from the current state of grokpedia_articles.
 * Call this after bulk inserts that bypassed the triggers (e.g., seed data).
 */
export function rebuildFTSIndex(): void {
  ensureFTS();
  db.run(sql`INSERT INTO grokpedia_fts(grokpedia_fts) VALUES ('rebuild')`);
}
