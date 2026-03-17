import { z } from "zod/v4";

export const QuestionSchema = z.object({
  id: z.string(),
  type: z.enum(["mcq", "fill_blank", "free_response", "code_challenge"]),
  question: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  explanation: z.string(),
  hint: z.string(),
  difficulty: z.number().min(1).max(5),
});

export const QuizSchema = z.object({
  topic: z.string(),
  questions: z.array(QuestionSchema).min(3).max(10),
  passingScore: z.number().min(0).max(100),
});

export const AssessmentSchema = z.object({
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  feedback: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  xpEarned: z.number(),
});

export const ReviewCardSchema = z.object({
  question: z.string(),
  answer: z.string(),
  hint: z.string().optional(),
});

export const ReviewGenerationSchema = z.object({
  cards: z.array(ReviewCardSchema).min(3).max(5),
});

export type Question = z.infer<typeof QuestionSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
export type Assessment = z.infer<typeof AssessmentSchema>;
export type ReviewCard = z.infer<typeof ReviewCardSchema>;
export type ReviewGeneration = z.infer<typeof ReviewGenerationSchema>;
