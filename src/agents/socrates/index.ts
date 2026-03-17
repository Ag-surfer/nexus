import type { AgentInput, AgentOutput } from "../types";
import { buildStudentContext } from "../context";
import { runAgent } from "../runner";
import { buildSystemPrompt } from "./prompt";
import { TeachingResponseSchema } from "./schema";
import { socratesTools } from "./tools";
import { getPathWithLessons } from "@/services/db/queries/paths";
import { getTutorMessages, saveTutorMessage } from "@/services/db/queries/activity";

export async function invokeSocrates(input: AgentInput): Promise<AgentOutput> {
  const pathId = input.payload.pathId as string | undefined;
  const lessonId = input.payload.lessonId as string | undefined;
  const userMessage = (input.payload.message as string) ?? "Start teaching this lesson.";

  let lessonTitle = "General Topic";
  let lessonObjectives: string[] = ["Learn the fundamentals"];

  if (pathId && lessonId) {
    const pathData = getPathWithLessons(pathId);
    if (pathData) {
      const lesson = pathData.lessons.find((l) => l.id === lessonId);
      if (lesson) {
        lessonTitle = lesson.title;
        lessonObjectives = (lesson.objectives as string[]) ?? lessonObjectives;
      }
    }
  }

  // Save user message to history
  if (lessonId) {
    saveTutorMessage(lessonId, "user", userMessage);
  }

  // Build conversation context from history
  const history = lessonId ? getTutorMessages(lessonId) : [];
  const historyContext = history.length > 0
    ? `\n\nConversation so far:\n${history.slice(-10).map((m) => `${m.role}: ${m.content}`).join("\n")}`
    : "";

  const context = buildStudentContext(pathId, lessonId);
  const system = buildSystemPrompt(context, lessonTitle, lessonObjectives);

  const result = await runAgent({
    agent: "socrates",
    action: input.action,
    prompt: `${userMessage}${historyContext}`,
    system,
    tools: socratesTools,
    outputSchema: TeachingResponseSchema,
    activityMessage: `Tutoring on "${lessonTitle}"`,
  });

  // Save assistant response to history
  const data = result.data as Record<string, unknown>;
  if (lessonId && data.message) {
    saveTutorMessage(lessonId, "assistant", data.message as string);
  }

  return result;
}
