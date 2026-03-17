"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Sprout,
  BookOpen,
  LayoutDashboard,
  GraduationCap,
  FlaskConical,
  TrendingUp,
  Trophy,
  Settings,
  Sparkles,
  StickyNote,
  RotateCcw,
  BarChart3,
  Zap,
  Plus,
  Map,
  FileText,
  Search,
  Telescope,
} from "lucide-react";
import {
  CommandDialog,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, shortcut: "1" },
  { label: "Learn", href: "/learn", icon: GraduationCap, shortcut: "2" },
  { label: "Labs", href: "/labs", icon: FlaskConical, shortcut: "3" },
  { label: "Progress", href: "/progress", icon: TrendingUp, shortcut: "4" },
  { label: "Review", href: "/review", icon: RotateCcw, shortcut: "5" },
  { label: "Achievements", href: "/achievements", icon: Trophy, shortcut: "6" },
  { label: "Notes", href: "/notes", icon: StickyNote, shortcut: "7" },
  { label: "Weekly Digest", href: "/digest", icon: BarChart3, shortcut: "8" },
  { label: "Challenge Mode", href: "/challenge", icon: Zap },
  { label: "Skill Map", href: "/skills", icon: Map },
  { label: "Grokpedia", href: "/grokpedia", icon: Telescope },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

const SEARCH_ICON_MAP: Record<string, typeof FileText> = {
  "file-text": FileText,
  "book-open": BookOpen,
  "graduation-cap": GraduationCap,
  trophy: Trophy,
  telescope: Telescope,
};

interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  domain?: string;
  href: string;
  icon: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onCustom = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("open-command-palette", onCustom);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("open-command-palette", onCustom);
    };
  }, []);

  // Live search as user types
  const handleSearch = useCallback((value: string) => {
    if (value.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results ?? []);
        }
      } catch {
        setSearchResults([]);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  function navigate(href: string) {
    setOpen(false);
    setSearchResults([]);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setSearchResults([]); } }}>
      <Command className="bg-garden-surface border border-garden-border-subtle">
        <CommandInput
          placeholder="Search notes, lessons, paths... or navigate"
          onValueChange={handleSearch}
        />
        <CommandList>
          <CommandEmpty className="text-garden-text-muted">
            No results found.
          </CommandEmpty>

          {/* Search results — shown when typing */}
          {searchResults.length > 0 && (
            <>
              <CommandGroup heading="Search Results">
                {searchResults.map((result) => {
                  const Icon = SEARCH_ICON_MAP[result.icon] ?? Search;
                  return (
                    <CommandItem
                      key={`${result.type}-${result.id}`}
                      value={`search-${result.title}`}
                      onSelect={() => navigate(result.href)}
                      className="text-garden-text-muted data-selected:text-garden-text"
                    >
                      <Icon className="h-4 w-4 text-garden-violet" />
                      <div className="flex-1 min-w-0">
                        <span className="block truncate">{result.title}</span>
                        <span className="block text-[10px] text-garden-text-faint truncate">{result.subtitle}</span>
                      </div>
                      {result.domain && (
                        <span className="font-mono text-[9px] text-garden-text-faint uppercase">{result.domain}</span>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          <CommandGroup heading="Quick Actions">
            <CommandItem
              onSelect={() => {
                setOpen(false);
                document.dispatchEvent(new CustomEvent("open-start-path-dialog"));
              }}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Sprout className="h-4 w-4 text-garden-green" />
              <span>Start New Path</span>
            </CommandItem>
            <CommandItem
              onSelect={async () => {
                setOpen(false);
                try {
                  const res = await fetch("/api/paths");
                  const paths = await res.json();
                  if (paths.length > 0) {
                    router.push(`/learn/${paths[0].id}`);
                  } else {
                    router.push("/learn");
                  }
                } catch {
                  router.push("/learn");
                }
              }}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <BookOpen className="h-4 w-4 text-garden-gold" />
              <span>Continue Learning</span>
            </CommandItem>
            <CommandItem
              onSelect={() => navigate("/review")}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Sparkles className="h-4 w-4 text-garden-violet" />
              <span>Quick Review</span>
            </CommandItem>
            <CommandItem
              onSelect={() => navigate("/challenge")}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Zap className="h-4 w-4 text-garden-rose" />
              <span>Start Challenge</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                router.push("/notes");
                setTimeout(() => document.dispatchEvent(new CustomEvent("create-new-note")), 300);
              }}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Plus className="h-4 w-4 text-garden-cyan" />
              <span>New Note</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                document.dispatchEvent(new CustomEvent("open-deep-search-dialog"));
              }}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Search className="h-4 w-4 text-garden-gold" />
              <span>Deep Search a Topic</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setOpen(false);
                router.push("/grokpedia");
                setTimeout(() => document.dispatchEvent(new CustomEvent("open-grokpedia-generate")), 300);
              }}
              className="text-garden-text-muted data-selected:text-garden-text"
            >
              <Telescope className="h-4 w-4 text-garden-violet" />
              <span>Generate Grokpedia Article</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Navigation">
            {NAV_ITEMS.map(({ label, href, icon: Icon, ...rest }) => (
              <CommandItem
                key={href}
                onSelect={() => navigate(href)}
                className="text-garden-text-muted data-selected:text-garden-text"
              >
                <Icon className="h-4 w-4 text-garden-gold" />
                <span className="flex-1">{label}</span>
                {"shortcut" in rest && (
                  <kbd className="ml-auto font-mono text-[10px] text-garden-text-faint bg-garden-bg-deep px-1.5 py-0.5 rounded border border-garden-border-subtle">
                    {rest.shortcut}
                  </kbd>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
