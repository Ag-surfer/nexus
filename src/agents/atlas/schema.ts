import { z } from "zod/v4";

export const LessonPlanSchema = z.object({
  id: z.string(),
  order: z.int().min(1),
  title: z.string().min(5).max(100),
  type: z.enum(["concept", "tutorial", "lab", "quiz", "checkpoint"]),
  estimatedMinutes: z.number().min(5).max(180),
  objectives: z.array(z.string()).min(1).max(5),
  labTemplateId: z.string().optional(),
  xpReward: z.number().min(25).max(300),
});

export const CurriculumSchema = z.object({
  title: z.string(),
  domain: z.enum(["cs", "infrastructure", "security", "ai-ml"]),
  difficulty: z.number().min(1).max(5),
  estimatedHours: z.number().min(1).max(100),
  prerequisites: z.array(z.string()),
  lessons: z.array(LessonPlanSchema).min(5).max(25),
  summary: z.string(),
});

export type LessonPlan = z.infer<typeof LessonPlanSchema>;
export type Curriculum = z.infer<typeof CurriculumSchema>;
