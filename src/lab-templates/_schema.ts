import { z } from "zod/v4";

export const LabObjectiveSchema = z.object({
  id: z.string(),
  description: z.string(),
  xp: z.number().min(10).max(100),
  hint: z.string(),
});

export const LabEnvironmentSchema = z.object({
  base_image: z.string(),
  resources: z.object({
    cpu: z.string().default("1.0"),
    memory: z.string().default("512m"),
    disk: z.string().default("2g"),
    network: z.enum(["bridge", "none"]).default("bridge"),
    timeout_minutes: z.number().default(120),
  }),
  packages: z.array(z.string()),
  allowed_ports: z.array(z.number()).default([]),
});

export const LabTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  domain: z.enum(["cs", "infrastructure", "security", "ai-ml"]),
  difficulty: z.number().min(1).max(5),
  estimated_minutes: z.number().min(10).max(180),
  description: z.string(),
  environment: LabEnvironmentSchema,
  seed_files: z.record(z.string(), z.string()),
  objectives: z.array(LabObjectiveSchema).min(2).max(8),
  total_xp: z.number(),
  prerequisite_skills: z.array(z.string()).default([]),
});

export type LabTemplate = z.infer<typeof LabTemplateSchema>;
export type LabObjective = z.infer<typeof LabObjectiveSchema>;
