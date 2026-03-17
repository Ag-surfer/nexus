import type { Metadata } from "next";
import { getAllNotes } from "@/services/db/queries/notes";
import { getActivePaths } from "@/services/db/queries/paths";
import { NotesView } from "@/components/notes/notes-view";
import { DeepSearchButton } from "@/components/notes/deep-search-button";

export const metadata: Metadata = {
  title: "Knowledge Vault — NEXUS",
  description: "Your growing second brain",
};

export default function NotesPage() {
  const allNotes = getAllNotes();
  const paths = getActivePaths();

  const pathMap = Object.fromEntries(paths.map((p) => [p.id, p.title]));

  const notesWithPath = allNotes.map((note) => ({
    ...note,
    pathTitle: note.pathId ? (pathMap[note.pathId] ?? null) : null,
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-garden-text">Knowledge Vault</h1>
          <p className="text-sm text-garden-text-muted mt-1">
            {allNotes.length} {allNotes.length === 1 ? "entry" : "entries"} &middot; Markdown editor with live preview
          </p>
        </div>
        <DeepSearchButton />
      </div>

      <NotesView notes={notesWithPath} />
    </div>
  );
}
