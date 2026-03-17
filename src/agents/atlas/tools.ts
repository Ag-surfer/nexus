import type { ToolDefinition } from "../runner";
import { buildStudentContext } from "../context";
import { getActivePaths } from "@/services/db/queries/paths";
import { listLabTemplates } from "@/services/sandbox/templates";

export const atlasTools: ToolDefinition[] = [
  {
    name: "get_student_context",
    description: "Get the current student's profile including level, XP, completed skills, recent scores, and streak.",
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
    name: "get_active_paths",
    description: "Get all currently active learning paths the student is enrolled in.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
    execute: () => {
      const paths = getActivePaths();
      return paths.map((p) => ({
        id: p.id,
        title: p.title,
        domain: p.domain,
        difficulty: p.difficulty,
        status: p.status,
      }));
    },
  },
  {
    name: "list_lab_templates",
    description: "List available lab template IDs that can be assigned to lab-type lessons.",
    input_schema: {
      type: "object" as const,
      properties: {
        domain: { type: "string", description: "Filter by domain (cs, infrastructure, security, ai-ml)" },
      },
      required: [],
    },
    execute: (input) => {
      const domain = input.domain as string | undefined;
      const templates = listLabTemplates(domain);
      return templates.map((t) => ({
        id: t.id,
        name: t.name,
        domain: t.domain,
        difficulty: t.difficulty,
        estimated_minutes: t.estimated_minutes,
        objectives: t.objectives.length,
        total_xp: t.total_xp,
      }));
    },
  },
];
