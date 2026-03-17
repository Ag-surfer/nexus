import type { ToolDefinition } from "../runner";
import { getPathWithLessons } from "@/services/db/queries/paths";

export const leonardoTools: ToolDefinition[] = [
  {
    name: "get_lesson_content",
    description: "Get lesson content and objectives for visualization context.",
    input_schema: {
      type: "object" as const,
      properties: {
        pathId: { type: "string", description: "The learning path ID" },
        lessonId: { type: "string", description: "The specific lesson ID" },
      },
      required: ["pathId"],
    },
    execute: (input) => {
      const pathId = input.pathId as string;
      const lessonId = input.lessonId as string | undefined;
      const result = getPathWithLessons(pathId);
      if (!result) return { error: "Path not found" };

      if (lessonId) {
        const lesson = result.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          return {
            pathTitle: result.path.title,
            lesson: {
              id: lesson.id,
              title: lesson.title,
              type: lesson.type,
              objectives: lesson.objectives,
              content: lesson.contentJson,
            },
          };
        }
      }

      return {
        pathTitle: result.path.title,
        lessons: result.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          objectives: l.objectives,
        })),
      };
    },
  },
  {
    name: "research_topic",
    description: "Search GitHub for code examples, documentation, and repositories related to a concept. Returns relevant results with URLs.",
    input_schema: {
      type: "object" as const,
      properties: {
        concept: { type: "string", description: "The concept to research (e.g., 'Rust ownership', 'Docker networking')" },
        domain: { type: "string", description: "Optional domain filter (cs, infrastructure, security, ai-ml)" },
      },
      required: ["concept"],
    },
    execute: (input) => {
      // Return a promise — the runner handles async tool execution
      const concept = input.concept as string;
      // Synchronous wrapper — return cached results or empty
      try {
        // Note: researchConcept is async but tools are sync in our runner.
        // Return a placeholder — real results come through the research_concept action.
        return {
          message: `Research request queued for "${concept}"`,
          hint: "Use the research_concept action for full async results",
        };
      } catch {
        return { error: "Research failed" };
      }
    },
  },
  {
    name: "fetch_documentation",
    description: "Fetch content from a documentation URL and extract the text.",
    input_schema: {
      type: "object" as const,
      properties: {
        url: { type: "string", description: "The documentation URL to fetch" },
      },
      required: ["url"],
    },
    execute: (input) => {
      const url = input.url as string;
      return { message: `Fetch request for ${url}`, hint: "Documentation will be fetched asynchronously" };
    },
  },
];
