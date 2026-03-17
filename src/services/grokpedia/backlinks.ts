/**
 * Backlink detection for Grokpedia articles.
 *
 * Scans article content for [[wikilink]] syntax, resolves each link text to an
 * existing article by matching slug (case-insensitive, spaces → hyphens), and
 * creates backlink records in grokpedia_backlinks.
 *
 * Pure service — no AI calls. Deterministic: same content → same backlinks.
 */

import { eq, sql } from "drizzle-orm";
import { db } from "../db/index";
import { grokpediaArticles } from "../db/schema";
import { createBacklink } from "./queries";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract all [[wikilink]] texts from markdown content. */
function extractWikilinks(content: string): string[] {
  const pattern = /\[\[([^\]]+)\]\]/g;
  const links: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    links.push(match[1].trim());
  }
  return [...new Set(links)]; // deduplicate
}

/** Normalise a wikilink text to a slug format for matching. */
function wikilinkToSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

/** Extract the surrounding sentence (up to 120 chars) for context. */
function extractContext(content: string, wikilinkText: string): string | undefined {
  const idx = content.indexOf(`[[${wikilinkText}]]`);
  if (idx === -1) return undefined;
  const start = Math.max(0, idx - 60);
  const end = Math.min(content.length, idx + wikilinkText.length + 62 + 4);
  return content.slice(start, end).replace(/\n+/g, " ").trim();
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Scan `content` for [[wikilinks]], resolve each to an article by slug, and
 * create backlink records from `articleId` to each resolved target.
 */
export function detectAndCreateBacklinks(
  articleId: string,
  content: string,
): void {
  const links = extractWikilinks(content);
  if (links.length === 0) return;

  for (const linkText of links) {
    const candidateSlug = wikilinkToSlug(linkText);

    // Match by exact slug or by title (case-insensitive)
    const target = db
      .select({ id: grokpediaArticles.id })
      .from(grokpediaArticles)
      .where(
        sql`lower(${grokpediaArticles.slug}) = ${candidateSlug}
            OR lower(${grokpediaArticles.title}) = ${linkText.toLowerCase()}`,
      )
      .get();

    if (!target) continue;
    if (target.id === articleId) continue; // skip self-links

    const context = extractContext(content, linkText);
    createBacklink(articleId, target.id, context);
  }
}

/**
 * Return the wikilink texts in `content` that do NOT resolve to any existing
 * article. Useful for surfacing "wanted pages" in the UI.
 */
export function getUnresolvedLinks(content: string): string[] {
  const links = extractWikilinks(content);
  if (links.length === 0) return [];

  const unresolved: string[] = [];

  for (const linkText of links) {
    const candidateSlug = wikilinkToSlug(linkText);

    const exists = db
      .select({ id: grokpediaArticles.id })
      .from(grokpediaArticles)
      .where(
        sql`lower(${grokpediaArticles.slug}) = ${candidateSlug}
            OR lower(${grokpediaArticles.title}) = ${linkText.toLowerCase()}`,
      )
      .get();

    if (!exists) {
      unresolved.push(linkText);
    }
  }

  return unresolved;
}

/** Exposed for testing and seed scripts. */
export { extractWikilinks, wikilinkToSlug };
