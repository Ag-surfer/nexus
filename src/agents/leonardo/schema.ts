import { z } from "zod/v4";

export const DiagramElementSchema = z.object({
  id: z.string(),
  type: z.enum(["box", "arrow", "text", "group", "icon"]),
  label: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number().optional(),
  height: z.number().optional(),
  color: z.string().optional(),
  connectedTo: z.array(z.string()).optional(),
});

export const DiagramSchema = z.object({
  title: z.string(),
  diagramType: z.enum(["flowchart", "architecture", "sequence", "concept_map", "memory_layout", "tree"]),
  elements: z.array(DiagramElementSchema).min(2).max(10),
  description: z.string(),
});

export type DiagramElement = z.infer<typeof DiagramElementSchema>;
export type Diagram = z.infer<typeof DiagramSchema>;
