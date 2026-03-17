"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Bold,
  Italic,
  Code,
  List,
  ListOrdered,
  Quote,
  Link2,
  Heading2,
  Strikethrough,
  CheckSquare,
  Eye,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { parseMarkdown } from "@/lib/markdown";

interface NoteEditorProps {
  initialTitle: string;
  initialContent: string;
  initialTags: string[];
  initialDomain: string | null;
  isNew?: boolean;
  onSave: (data: { title: string; content: string; tags: string[]; domain: string | null }) => Promise<void>;
  onCancel: () => void;
  className?: string;
}

type ViewMode = "edit" | "preview" | "split";

interface ToolbarAction {
  icon: typeof Bold;
  label: string;
  prefix: string;
  suffix: string;
  block?: boolean;
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { icon: Heading2, label: "Heading", prefix: "## ", suffix: "", block: true },
  { icon: Bold, label: "Bold", prefix: "**", suffix: "**" },
  { icon: Italic, label: "Italic", prefix: "*", suffix: "*" },
  { icon: Strikethrough, label: "Strikethrough", prefix: "~~", suffix: "~~" },
  { icon: Code, label: "Code", prefix: "`", suffix: "`" },
  { icon: Link2, label: "Link", prefix: "[", suffix: "](url)" },
  { icon: Quote, label: "Quote", prefix: "> ", suffix: "", block: true },
  { icon: List, label: "Bullet list", prefix: "- ", suffix: "", block: true },
  { icon: ListOrdered, label: "Numbered list", prefix: "1. ", suffix: "", block: true },
  { icon: CheckSquare, label: "Task", prefix: "- [ ] ", suffix: "", block: true },
];

const DOMAINS = [
  { value: "", label: "None" },
  { value: "cs", label: "CS" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "security", label: "Security" },
  { value: "ai-ml", label: "AI / ML" },
];

export function NoteEditor({
  initialTitle,
  initialContent,
  initialTags,
  initialDomain,
  isNew,
  onSave,
  onCancel,
  className,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState("");
  const [domain, setDomain] = useState(initialDomain ?? "");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertFormatting = useCallback((action: ToolbarAction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end);

    let newContent: string;
    let cursorPos: number;

    if (action.block) {
      // Block-level: insert at line start
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      newContent = content.slice(0, lineStart) + action.prefix + content.slice(lineStart);
      cursorPos = start + action.prefix.length;
    } else if (selected) {
      // Wrap selection
      newContent = content.slice(0, start) + action.prefix + selected + action.suffix + content.slice(end);
      cursorPos = start + action.prefix.length + selected.length + action.suffix.length;
    } else {
      // Insert at cursor
      newContent = content.slice(0, start) + action.prefix + action.suffix + content.slice(end);
      cursorPos = start + action.prefix.length;
    }

    setContent(newContent);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  }, [content]);

  const handleSave = useCallback(async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({ title: title.trim(), content, tags, domain: domain || null });
    } finally {
      setSaving(false);
    }
  }, [title, saving, onSave, content, tags, domain]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!textareaRef.current || document.activeElement !== textareaRef.current) return;

      if (e.metaKey || e.ctrlKey) {
        if (e.key === "b") { e.preventDefault(); insertFormatting(TOOLBAR_ACTIONS[1]); }
        if (e.key === "i") { e.preventDefault(); insertFormatting(TOOLBAR_ACTIONS[2]); }
        if (e.key === "k") { e.preventDefault(); insertFormatting(TOOLBAR_ACTIONS[5]); }
        if (e.key === "s") {
          e.preventDefault();
          handleSave();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [insertFormatting, handleSave]);

  function handleAddTag(e: React.KeyboardEvent) {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setTagInput("");
    }
  }

  function handleRemoveTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  const rendered = parseMarkdown(content || "*Start writing...*");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={cn("flex flex-col h-full", className)}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-garden-border-subtle">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <span className="font-mono text-[10px] text-garden-text-faint uppercase tracking-wider">
            {isNew ? "New Note" : "Editing"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* View mode toggle */}
          {(["edit", "split", "preview"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={cn(
                "p-1.5 rounded-lg text-xs transition-colors",
                viewMode === mode
                  ? "bg-garden-surface text-garden-text"
                  : "text-garden-text-faint hover:text-garden-text-muted",
              )}
            >
              {mode === "edit" ? <Pencil className="h-3.5 w-3.5" /> :
               mode === "preview" ? <Eye className="h-3.5 w-3.5" /> :
               <span className="font-mono text-[10px]">Split</span>}
            </button>
          ))}

          <div className="w-px h-4 bg-garden-border-subtle mx-1" />

          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || saving}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              "bg-garden-gold text-garden-bg hover:bg-garden-gold-dim",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="px-4 pt-4 pb-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className={cn(
            "w-full font-serif text-xl font-bold text-garden-text bg-transparent",
            "placeholder:text-garden-text-faint",
            "focus:outline-none",
          )}
        />
      </div>

      {/* Metadata row: domain + tags */}
      <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className={cn(
            "rounded-lg px-2 py-1 text-xs font-mono",
            "bg-garden-surface border border-garden-border-subtle",
            "text-garden-text-muted focus:outline-none focus:border-garden-gold/30",
          )}
        >
          {DOMAINS.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-garden-gold/10 border border-garden-gold/20 px-2 py-0.5 text-[10px] text-garden-gold"
            >
              {tag}
              <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-garden-text transition-colors">
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="+ tag"
            className="w-16 bg-transparent text-[10px] text-garden-text-faint placeholder:text-garden-text-faint focus:outline-none focus:text-garden-text"
          />
        </div>
      </div>

      {/* Toolbar */}
      {viewMode !== "preview" && (
        <div className="flex items-center gap-0.5 px-4 py-1.5 border-y border-garden-border-subtle overflow-x-auto">
          {TOOLBAR_ACTIONS.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => insertFormatting(action)}
              title={action.label}
              className="p-1.5 rounded-md text-garden-text-muted hover:text-garden-text hover:bg-garden-surface-hover transition-colors"
            >
              <action.icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      )}

      {/* Content area */}
      <div className="flex-1 flex min-h-0">
        {/* Editor pane */}
        {viewMode !== "preview" && (
          <div className={cn("flex-1 flex flex-col", viewMode === "split" && "border-r border-garden-border-subtle")}>
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing in markdown..."
              className={cn(
                "flex-1 w-full resize-none p-4",
                "bg-transparent font-mono text-sm text-garden-text leading-relaxed",
                "placeholder:text-garden-text-faint",
                "focus:outline-none",
              )}
              spellCheck={false}
            />
          </div>
        )}

        {/* Preview pane */}
        {viewMode !== "edit" && (
          <div className={cn("flex-1 overflow-y-auto p-4", viewMode === "split" && "bg-garden-bg/30")}>
            <div className="prose-garden max-w-none">
              {rendered}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
