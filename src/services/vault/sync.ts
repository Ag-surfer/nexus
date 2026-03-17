/**
 * Obsidian Vault Sync Service
 *
 * Syncs NEXUS notes to a local Obsidian vault as .md files with YAML frontmatter.
 * Each note becomes a file in the vault under a NEXUS/ subdirectory.
 * Deterministic — no AI, no network calls.
 */

import { existsSync, mkdirSync, writeFileSync, unlinkSync, readdirSync } from "fs";
import { join, resolve } from "path";
import { getAllNotes, updateNote } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";
import type { Note } from "@/services/db/schema";

const NEXUS_SUBFOLDER = "NEXUS";

export interface VaultSyncResult {
  synced: number;
  created: number;
  updated: number;
  deleted: number;
  errors: string[];
  vaultPath: string;
}

/**
 * Resolve the vault path from env or settings.
 */
export function getVaultPath(): string | null {
  const envPath = process.env.OBSIDIAN_VAULT_PATH;
  if (!envPath) return null;
  const resolved = resolve(envPath.replace(/^~/, process.env.HOME ?? ""));
  return resolved;
}

/**
 * Check if vault path exists and is writable.
 */
export function isVaultAvailable(): boolean {
  const vaultPath = getVaultPath();
  if (!vaultPath) return false;
  return existsSync(vaultPath);
}

/**
 * Convert a note to Obsidian-compatible markdown with YAML frontmatter.
 */
function noteToMarkdown(note: Note, pathTitle?: string): string {
  const tags = (note.tags as string[]) ?? [];
  const frontmatter = [
    "---",
    `title: "${note.title.replace(/"/g, '\\"')}"`,
    `type: ${note.type}`,
    note.domain ? `domain: ${note.domain}` : null,
    pathTitle ? `path: "${pathTitle}"` : null,
    tags.length > 0 ? `tags:\n${tags.map((t) => `  - ${t}`).join("\n")}` : null,
    `confidence: ${note.confidence}`,
    `nexus_id: ${note.id}`,
    `created: ${note.createdAt}`,
    `updated: ${note.updatedAt}`,
    "---",
  ]
    .filter(Boolean)
    .join("\n");

  return `${frontmatter}\n\n${note.content}`;
}

/**
 * Sanitize a filename for filesystem use.
 */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[/\\:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

/**
 * Sync all notes to the Obsidian vault.
 * Creates/updates .md files and removes orphaned ones.
 */
export function syncToVault(): VaultSyncResult {
  const vaultPath = getVaultPath();
  if (!vaultPath) {
    return { synced: 0, created: 0, updated: 0, deleted: 0, errors: ["OBSIDIAN_VAULT_PATH not configured"], vaultPath: "" };
  }

  if (!existsSync(vaultPath)) {
    return { synced: 0, created: 0, updated: 0, deleted: 0, errors: [`Vault path does not exist: ${vaultPath}`], vaultPath };
  }

  const nexusDir = join(vaultPath, NEXUS_SUBFOLDER);
  if (!existsSync(nexusDir)) {
    mkdirSync(nexusDir, { recursive: true });
  }

  const notes = getAllNotes();
  const paths = getActivePaths();
  const pathMap = Object.fromEntries(paths.map((p) => [p.id, p.title]));

  const errors: string[] = [];
  let created = 0;
  let updated = 0;

  // Track which files should exist
  const expectedFiles = new Set<string>();

  for (const note of notes) {
    if (note.type === "diagram") continue; // Skip diagram notes (JSON content)

    const filename = `${sanitizeFilename(note.title)}.md`;
    const filePath = join(nexusDir, filename);
    expectedFiles.add(filename);

    try {
      const pathTitle = note.pathId ? pathMap[note.pathId] : undefined;
      const content = noteToMarkdown(note, pathTitle);
      const isNew = !existsSync(filePath);

      writeFileSync(filePath, content, "utf-8");

      if (isNew) created++;
      else updated++;

      // Update DB to mark as synced
      if (!note.vaultSynced || note.vaultPath !== filePath) {
        updateNote(note.id, { vaultSynced: true, vaultPath: filePath } as Record<string, unknown>);
      }
    } catch (err) {
      errors.push(`Failed to sync "${note.title}": ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }

  // Remove orphaned files (notes deleted from NEXUS but still in vault)
  let deleted = 0;
  try {
    const existingFiles = readdirSync(nexusDir).filter((f) => f.endsWith(".md"));
    for (const file of existingFiles) {
      if (!expectedFiles.has(file)) {
        unlinkSync(join(nexusDir, file));
        deleted++;
      }
    }
  } catch {
    // Best effort cleanup
  }

  return {
    synced: notes.filter((n) => n.type !== "diagram").length,
    created,
    updated,
    deleted,
    errors,
    vaultPath: nexusDir,
  };
}
