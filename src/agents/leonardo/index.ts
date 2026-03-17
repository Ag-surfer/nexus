import type { AgentInput, AgentOutput } from "../types";
import { buildStudentContext } from "../context";
import { runAgent } from "../runner";
import { buildSystemPrompt } from "./prompt";
import { DiagramSchema } from "./schema";
import { leonardoTools } from "./tools";
import { createNote } from "@/services/db/queries/notes";
import { v4 as uuid } from "uuid";

export async function invokeLeonardo(input: AgentInput): Promise<AgentOutput> {
  const concept = (input.payload.concept as string) ?? (input.payload.topic as string) ?? "general concept";
  const pathId = input.payload.pathId as string | undefined;
  const lessonId = input.payload.lessonId as string | undefined;
  const lessonContent = input.payload.lessonContent as string | undefined;
  const context = buildStudentContext(pathId, lessonId);
  const system = buildSystemPrompt(context, concept, lessonContent);

  const result = await runAgent({
    agent: "leonardo",
    action: input.action,
    prompt: `Create a clear, beginner-friendly diagram that visualizes: "${concept}". Choose the most appropriate diagram type and keep it simple with 5-8 elements maximum.`,
    system,
    tools: leonardoTools,
    outputSchema: DiagramSchema,
    activityMessage: `Generated diagram for "${concept}"`,
  });

  // Save diagram as a note
  const diagram = result.data as Record<string, unknown>;
  if (diagram.title) {
    createNote({
      id: uuid(),
      lessonId: lessonId ?? null,
      pathId: pathId ?? null,
      title: diagram.title as string,
      content: diagram.description as string,
      type: "diagram",
      diagramId: `diagram-${Date.now()}`,
    });
  }

  return result;
}
