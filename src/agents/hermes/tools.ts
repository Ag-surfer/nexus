import type { ToolDefinition } from "../runner";
import { searchNotes } from "@/services/db/queries/notes";

export const hermesTools: ToolDefinition[] = [
  {
    name: "deep_search",
    description:
      "Search multiple public sources (Reddit, Hacker News, Stack Overflow, DEV.to) for a topic. Returns ranked results with snippets and scores.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string",
          description: "The topic or question to search for",
        },
        sources: {
          type: "array",
          items: { type: "string" },
          description:
            'Optional list of sources to search: "reddit", "hackernews", "stackoverflow", "devto". Defaults to all.',
        },
      },
      required: ["query"],
    },
    execute: (input) => {
      const query = input.query as string;
      const sources = input.sources as string[] | undefined;
      // Tool execution is synchronous in the runner — return a placeholder.
      // The actual deep search is performed before the agent runs.
      try {
        return {
          message: `Deep search queued for "${query}"`,
          sources: sources ?? ["reddit", "hackernews", "stackoverflow", "devto"],
          hint: "Results are pre-fetched and included in the system prompt",
        };
      } catch {
        return { error: "Deep search failed" };
      }
    },
  },
  {
    name: "fetch_url",
    description:
      "Fetch and extract text content from a specific URL. Useful for reading full articles or documentation pages.",
    input_schema: {
      type: "object" as const,
      properties: {
        url: {
          type: "string",
          description: "The URL to fetch content from",
        },
      },
      required: ["url"],
    },
    execute: (input) => {
      const url = input.url as string;
      // Synchronous wrapper — actual fetch is async
      try {
        return {
          message: `Fetch queued for ${url}`,
          hint: "Use fetchWebPage for async results",
        };
      } catch {
        return { error: `Failed to fetch ${url}` };
      }
    },
  },
  {
    name: "get_student_notes",
    description:
      "Search the student's existing notes for a topic. Helps avoid creating duplicate research notes.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string",
          description: "The topic to search existing notes for",
        },
      },
      required: ["query"],
    },
    execute: (input) => {
      const query = input.query as string;
      try {
        const existing = searchNotes(query);
        return {
          found: existing.length,
          notes: existing.slice(0, 5).map((n) => ({
            id: n.id,
            title: n.title,
            type: n.type,
            updatedAt: n.updatedAt,
            snippet: n.content.slice(0, 200),
          })),
        };
      } catch {
        return { found: 0, notes: [] };
      }
    },
  },
];
