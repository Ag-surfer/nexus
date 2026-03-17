import type { ToolDefinition } from "../runner";
import { buildStudentContext } from "../context";
import { getPathWithLessons } from "@/services/db/queries/paths";

export const minervaTools: ToolDefinition[] = [
  {
    name: "get_lesson_content",
    description: "Get the lesson's objectives and content for generating relevant quiz questions.",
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
            domain: result.path.domain,
            lesson: {
              id: lesson.id,
              title: lesson.title,
              type: lesson.type,
              objectives: lesson.objectives,
            },
          };
        }
      }

      return {
        pathTitle: result.path.title,
        domain: result.path.domain,
        lessons: result.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          objectives: l.objectives,
        })),
      };
    },
  },
  {
    name: "get_student_context",
    description: "Get the current student's profile for difficulty calibration.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
    execute: () => {
      return buildStudentContext();
    },
  },
];
