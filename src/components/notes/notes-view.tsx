"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Search,
  Plus,
  FileText,
  GitBranch,
  Leaf,
  Calendar,
  Trash2,
  Pencil,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { parseMarkdown } from "@/lib/markdown";
import { NoteEditor } from "./note-editor";
import { BacklinksPanel } from "./backlinks-panel";
import { DiagramRenderer, type DiagramData } from "@/components/diagrams/diagram-renderer";
import { useRouter } from "next/navigation";

interface NoteData {
  id: string;
  title: string;
  content: string;
  type: string;
  domain: string | null;
  pathTitle: string | null;
  tags: string[] | null;
  confidence: number;
  createdAt: string;
  updatedAt: string;
}

interface NotesViewProps {
  notes: NoteData[];
  className?: string;
}

type FilterTab = "all" | "note" | "diagram";
type ViewState = { mode: "list" } | { mode: "view"; noteId: string } | { mode: "edit"; noteId: string } | { mode: "new" };

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "note", label: "Notes" },
  { id: "diagram", label: "Diagrams" },
];

const domainAccent: Record<string, string> = {
  cs: "text-garden-gold bg-garden-gold/10",
  infrastructure: "text-garden-cyan bg-garden-cyan/10",
  security: "text-garden-rose bg-garden-rose/10",
  "ai-ml": "text-garden-violet bg-garden-violet/10",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function NotesView({ notes: initialNotes, className }: NotesViewProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [viewState, setViewState] = useState<ViewState>({ mode: "list" });
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return notes.filter((n) => {
      const matchesTab = activeTab === "all" || n.type === activeTab;
      const matchesSearch = !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [notes, query, activeTab]);

  const selectedNote = useMemo(() => {
    if (viewState.mode === "view" || viewState.mode === "edit") {
      return notes.find((n) => n.id === viewState.noteId) ?? null;
    }
    return null;
  }, [notes, viewState]);

  const backlinks = useMemo(() => {
    if (!selectedNote) return [];
    const pattern = `[[${selectedNote.title}]]`;
    return notes.filter((n) => n.id !== selectedNote.id && n.content.includes(pattern));
  }, [notes, selectedNote]);

  const handleSave = useCallback(async (data: { title: string; content: string; tags: string[]; domain: string | null }) => {
    if (viewState.mode === "new") {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const { note } = await res.json();
        setNotes((prev) => [{ ...note, pathTitle: null }, ...prev]);
        setViewState({ mode: "view", noteId: note.id });
        router.refresh();
      }
    } else if (viewState.mode === "edit" && selectedNote) {
      const res = await fetch(`/api/notes/${selectedNote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const { note } = await res.json();
        setNotes((prev) => prev.map((n) => n.id === note.id ? { ...n, ...note } : n));
        setViewState({ mode: "view", noteId: note.id });
        router.refresh();
      }
    }
  }, [viewState, selectedNote, router]);

  async function handleDelete(noteId: string) {
    setDeleting(noteId);
    try {
      const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== noteId));
        setViewState({ mode: "list" });
        router.refresh();
      }
    } finally {
      setDeleting(null);
    }
  }

  // Editor mode (new or edit)
  if (viewState.mode === "new" || viewState.mode === "edit") {
    return (
      <div className={cn("flex flex-col h-[calc(100vh-12rem)] rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle overflow-hidden", className)}>
        <NoteEditor
          initialTitle={viewState.mode === "edit" && selectedNote ? selectedNote.title : ""}
          initialContent={viewState.mode === "edit" && selectedNote ? selectedNote.content : ""}
          initialTags={viewState.mode === "edit" && selectedNote ? (selectedNote.tags ?? []) : []}
          initialDomain={viewState.mode === "edit" && selectedNote ? selectedNote.domain : null}
          isNew={viewState.mode === "new"}
          onSave={handleSave}
          onCancel={() => setViewState(selectedNote ? { mode: "view", noteId: selectedNote.id } : { mode: "list" })}
        />
      </div>
    );
  }

  return (
    <div className={cn("flex h-[calc(100vh-12rem)] rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle overflow-hidden", className)}>
      {/* Sidebar */}
      <div className={cn(
        "flex flex-col border-r border-garden-border-subtle",
        viewState.mode === "view" ? "hidden md:flex w-72 shrink-0" : "flex-1",
      )}>
        {/* Sidebar header */}
        <div className="flex items-center justify-between gap-2 p-3 border-b border-garden-border-subtle">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-garden-text-faint pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-garden-bg/50 border border-garden-border-subtle text-xs text-garden-text placeholder:text-garden-text-faint focus:outline-none focus:border-garden-gold/30 transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={() => setViewState({ mode: "new" })}
            className="p-1.5 rounded-lg bg-garden-gold text-garden-bg hover:bg-garden-gold-dim transition-colors"
            title="New note"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-0.5 px-3 py-2 border-b border-garden-border-subtle">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-2.5 py-1 rounded-md text-[10px] font-medium uppercase tracking-wider transition-colors",
                activeTab === tab.id
                  ? "bg-garden-gold/10 text-garden-gold"
                  : "text-garden-text-faint hover:text-garden-text-muted",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Note list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <Leaf className="h-8 w-8 text-garden-gold/40 mb-2" />
              <p className="text-xs text-garden-text-muted">
                {query ? "No matches" : "No notes yet"}
              </p>
            </div>
          ) : (
            <div className="py-1">
              {filtered.map((note) => {
                const isActive = viewState.mode === "view" && viewState.noteId === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setViewState({ mode: "view", noteId: note.id })}
                    className={cn(
                      "w-full text-left px-3 py-2.5 transition-colors",
                      "hover:bg-garden-surface-hover",
                      isActive && "bg-garden-surface-hover border-l-2 border-l-garden-gold",
                    )}
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      {note.type === "diagram" ? (
                        <GitBranch className="h-3 w-3 text-garden-violet shrink-0" />
                      ) : (
                        <FileText className="h-3 w-3 text-garden-text-faint shrink-0" />
                      )}
                      <span className="font-sans text-sm font-medium text-garden-text truncate">
                        {note.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-5">
                      {note.domain && (
                        <span className={cn(
                          "font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded",
                          domainAccent[note.domain] ?? "text-garden-text-faint",
                        )}>
                          {note.domain}
                        </span>
                      )}
                      <span className="font-mono text-[9px] text-garden-text-faint">
                        {formatDate(note.updatedAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main content area */}
      {viewState.mode === "view" && selectedNote ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* View header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-garden-border-subtle">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setViewState({ mode: "list" })}
                className="md:hidden p-1.5 rounded-lg text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="font-serif text-lg font-bold text-garden-text truncate">
                {selectedNote.title}
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewState({ mode: "edit", noteId: selectedNote.id })}
                className="p-1.5 rounded-lg text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(selectedNote.id)}
                disabled={deleting === selectedNote.id}
                className="p-1.5 rounded-lg text-garden-text-muted hover:text-garden-rose hover:bg-garden-rose/10 transition-colors disabled:opacity-50"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-garden-border-subtle">
            {selectedNote.domain && (
              <span className={cn(
                "font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border",
                domainAccent[selectedNote.domain] ?? "text-garden-text-faint",
              )}>
                {selectedNote.domain}
              </span>
            )}
            {selectedNote.tags?.map((tag) => (
              <span key={tag} className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-garden-gold/10 border border-garden-gold/20 text-garden-gold">
                {tag}
              </span>
            ))}
            {selectedNote.pathTitle && (
              <span className="font-mono text-[10px] text-garden-text-faint">
                from: {selectedNote.pathTitle}
              </span>
            )}
            <span className="ml-auto font-mono text-[10px] text-garden-text-faint flex items-center gap-1">
              <Calendar className="h-2.5 w-2.5" />
              {formatDate(selectedNote.updatedAt)}
            </span>
          </div>

          {/* Rendered content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {selectedNote.type === "diagram" && selectedNote.content ? (
              (() => {
                try {
                  const parsed = JSON.parse(selectedNote.content) as DiagramData;
                  return <DiagramRenderer diagram={parsed} />;
                } catch {
                  return <div className="prose-garden">{parseMarkdown(selectedNote.content)}</div>;
                }
              })()
            ) : (
              <div className="prose-garden max-w-none">
                {parseMarkdown(selectedNote.content || "*No content yet. Click edit to start writing.*")}
              </div>
            )}
          </div>

          {/* Backlinks */}
          <BacklinksPanel
            backlinks={backlinks.map((b) => ({ id: b.id, title: b.title, domain: b.domain }))}
            onSelect={(id) => setViewState({ mode: "view", noteId: id })}
          />
        </div>
      ) : viewState.mode === "list" ? (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center px-8">
          {/* Show most recent note preview instead of empty state */}
          {notes.length > 0 ? (
            <div className="w-full max-w-md space-y-4">
              <p className="font-mono text-[10px] text-garden-text-faint uppercase tracking-wider text-center">Most Recent</p>
              <button
                type="button"
                onClick={() => setViewState({ mode: "view", noteId: notes[0].id })}
                className="w-full text-left rounded-xl bg-garden-surface/50 border border-garden-border-subtle p-4 hover:border-garden-gold/20 transition-colors"
              >
                <p className="font-serif text-base font-semibold text-garden-text mb-1">{notes[0].title}</p>
                <p className="text-xs text-garden-text-muted line-clamp-3 leading-relaxed">{notes[0].content.slice(0, 150)}...</p>
                <p className="font-mono text-[9px] text-garden-text-faint mt-2">{formatDate(notes[0].updatedAt)}</p>
              </button>
              <div className="text-center space-y-2">
                <p className="text-xs text-garden-text-faint">or</p>
                <button
                  type="button"
                  onClick={() => setViewState({ mode: "new" })}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium bg-garden-gold text-garden-bg hover:bg-garden-gold-dim transition-colors"
                >
                  <Plus className="h-3 w-3" />
                  New Note
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-center">
              <Leaf className="h-10 w-10 text-garden-gold/30" />
              <p className="text-sm text-garden-text-muted">Your knowledge garden awaits</p>
              <p className="text-xs text-garden-text-faint max-w-xs">Notes created during lessons appear here. You can also create standalone notes for any topic.</p>
              <button
                type="button"
                onClick={() => setViewState({ mode: "new" })}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium bg-garden-gold text-garden-bg hover:bg-garden-gold-dim transition-colors"
              >
                <Plus className="h-3 w-3" />
                New Note
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
