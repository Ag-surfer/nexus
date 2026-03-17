import type { AgentInput, AgentOutput } from "../types";
import { buildStudentContext } from "../context";
import { runAgent } from "../runner";
import { buildSystemPrompt } from "./prompt";
import { CurriculumSchema, type Curriculum } from "./schema";
import { atlasTools } from "./tools";
import { createPath } from "@/services/db/queries/paths";
import { v4 as uuid } from "uuid";
import { db } from "@/services/db";
import { lessons } from "@/services/db/schema";

export async function invokeAtlas(input: AgentInput): Promise<AgentOutput> {
  const topic = (input.payload.topic as string) ?? "computer science fundamentals";
  const pathId = input.payload.pathId as string | undefined;
  const context = buildStudentContext(pathId);
  const system = buildSystemPrompt(context);

  const result = await runAgent({
    agent: "atlas",
    action: input.action,
    prompt: `Design a comprehensive learning path for: "${topic}". Create a structured curriculum with 8-15 lessons that takes a student from beginner to competent practitioner.`,
    system,
    tools: atlasTools,
    outputSchema: CurriculumSchema,
    activityMessage: `Generated curriculum for "${topic}"`,
  });

  // Persist curriculum to DB on success
  const curriculum = result.data as Curriculum;
  if (curriculum.lessons && input.action === "generate_curriculum") {
    const newPathId = uuid();
    createPath({
      id: newPathId,
      title: curriculum.title,
      domain: curriculum.domain,
      difficulty: String(curriculum.difficulty),
      estimatedHours: curriculum.estimatedHours,
      curriculumJson: curriculum.lessons,
      status: "active",
    });

    // Insert individual lessons
    for (const lesson of curriculum.lessons) {
      db.insert(lessons)
        .values({
          id: lesson.id,
          pathId: newPathId,
          order: lesson.order,
          title: lesson.title,
          type: lesson.type,
          objectives: lesson.objectives,
          labTemplateId: lesson.labTemplateId ?? null,
          xpReward: lesson.xpReward,
          status: lesson.order === 1 ? "available" : "locked",
        })
        .run();
    }

    result.data = { ...curriculum, pathId: newPathId };
  }

  return result;
}
