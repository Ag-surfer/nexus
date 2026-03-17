import { NextResponse } from "next/server";
import { getAllNotes } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";

/**
 * GET /api/export/notes
 * Downloads all notes as a single markdown file (no zip library needed).
 * Each note is separated by a horizontal rule with YAML-like frontmatter.
 */
export async function GET() {
  try {
    const notes = getAllNotes();
    const paths = getActivePaths();
    const pathMap = Object.fromEntries(paths.map((p) => [p.id, p.title]));

    if (notes.length === 0) {
      return NextResponse.json({ error: "No notes to export" }, { status: 404 });
    }

    const sections = notes.map((note) => {
      const pathTitle = note.pathId ? pathMap[note.pathId] ?? "" : "";
      const tags = (note.tags as string[]) ?? [];

      const frontmatter = [
        "---",
        `title: ${note.title}`,
        `type: ${note.type}`,
        note.domain ? `domain: ${note.domain}` : null,
        pathTitle ? `path: ${pathTitle}` : null,
        tags.length > 0 ? `tags: [${tags.join(", ")}]` : null,
        `confidence: ${note.confidence}`,
        `created: ${note.createdAt}`,
        `updated: ${note.updatedAt}`,
        "---",
      ]
        .filter(Boolean)
        .join("\n");

      return `${frontmatter}\n\n${note.content}`;
    });

    const exportContent = [
      `# NEXUS Knowledge Vault Export`,
      `> Exported on ${new Date().toISOString().slice(0, 10)}`,
      `> ${notes.length} notes`,
      "",
      ...sections.map((s, i) => (i > 0 ? `\n---\n\n${s}` : s)),
    ].join("\n");

    return new NextResponse(exportContent, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="nexus-notes-${new Date().toISOString().slice(0, 10)}.md"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
