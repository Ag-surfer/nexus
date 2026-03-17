import { z } from "zod/v4";

export const TeachingResponseSchema = z.object({
  message: z.string().min(1),
  strategy: z.enum(["analogy_first", "code_along", "visual", "socratic", "compare_contrast", "story"]),
  comprehensionCheck: z.string().optional(),
  codeExample: z
    .object({
      language: z.string(),
      code: z.string(),
    })
    .optional(),
  nextAction: z.enum(["continue", "quiz", "lab", "review"]),
});

export type TeachingResponse = z.infer<typeof TeachingResponseSchema>;
