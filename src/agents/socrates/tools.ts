import type { ToolDefinition } from "../runner";
import { buildStudentContext } from "../context";
import { getPathWithLessons } from "@/services/db/queries/paths";
import { getTutorMessages, saveTutorMessage } from "@/services/db/queries/activity";

export const socratesTools: ToolDefinition[] = [
  {
    name: "get_lesson_content",
    description: "Get the current lesson's content, objectives, and position within the learning path.",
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
            lesson: { id: lesson.id, title: lesson.title, type: lesson.type, objectives: lesson.objectives, order: lesson.order },
            totalLessons: result.lessons.length,
          };
        }
      }

      return {
        pathTitle: result.path.title,
        lessons: result.lessons.map((l) => ({ id: l.id, title: l.title, type: l.type, status: l.status, order: l.order })),
      };
    },
  },
  {
    name: "get_chat_history",
    description: "Get previous tutor conversation messages for a lesson to maintain context.",
    input_schema: {
      type: "object" as const,
      properties: {
        lessonId: { type: "string", description: "The lesson ID to get chat history for" },
      },
      required: ["lessonId"],
    },
    execute: (input) => {
      const messages = getTutorMessages(input.lessonId as string);
      return messages.map((m) => ({ role: m.role, content: m.content }));
    },
  },
  {
    name: "get_student_context",
    description: "Get the current student's profile including level, XP, completed skills, and streak.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
    execute: () => {
      return buildStudentContext();
    },
  },
  {
    name: "save_message",
    description: "Save a tutor message to the conversation history.",
    input_schema: {
      type: "object" as const,
      properties: {
        lessonId: { type: "string", description: "The lesson ID" },
        role: { type: "string", enum: ["user", "assistant"], description: "Message role" },
        content: { type: "string", description: "Message content" },
      },
      required: ["lessonId", "role", "content"],
    },
    execute: (input) => {
      saveTutorMessage(input.lessonId as string, input.role as string, input.content as string);
      return { saved: true };
    },
  },
];
