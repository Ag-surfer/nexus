import type { AgentInput, AgentOutput } from "../types";
import { buildStudentContext } from "../context";
import { runAgent } from "../runner";
import { buildQuizPrompt, buildAssessPrompt, buildReviewPrompt } from "./prompt";
import { QuizSchema, AssessmentSchema, ReviewGenerationSchema, type Assessment } from "./schema";
import { minervaTools } from "./tools";
import { addXP } from "@/services/db/queries/progress";

export async function invokeMinerva(input: AgentInput): Promise<AgentOutput> {
  const pathId = input.payload.pathId as string | undefined;
  const lessonId = input.payload.lessonId as string | undefined;
  const topic = (input.payload.topic as string) ?? "General Review";
  const context = buildStudentContext(pathId, lessonId);

  if (input.action === "quiz") {
    const objectives = (input.payload.objectives as string[]) ?? ["Understand the core concepts"];
    const system = buildQuizPrompt(context, topic, objectives);

    return runAgent({
      agent: "minerva",
      action: "quiz",
      prompt: `Generate a quiz for the topic: "${topic}". The student is at level ${context.level}. Create questions that test the learning objectives.`,
      system,
      tools: minervaTools,
      outputSchema: QuizSchema,
      activityMessage: `Generated quiz for "${topic}"`,
    });
  }

  if (input.action === "assess") {
    const answers = (input.payload.answers as { questionId: string; answer: string }[]) ?? [];
    const quiz = input.payload.quiz as {
      topic: string;
      questions: { id: string; correctAnswer: string; question: string; explanation: string }[];
    };

    if (!quiz) {
      return {
        agent: "minerva",
        action: "assess",
        data: { error: "Quiz data required for assessment" },
        activityMessage: "Assessment failed: no quiz data",
      };
    }

    const system = buildAssessPrompt(context, answers, quiz);

    const result = await runAgent({
      agent: "minerva",
      action: "assess",
      prompt: "Evaluate the student's answers and provide detailed, encouraging feedback.",
      system,
      tools: minervaTools,
      outputSchema: AssessmentSchema,
      activityMessage: `Assessed quiz on "${quiz.topic}"`,
    });

    // Award XP on successful assessment
    const assessment = result.data as Assessment;
    if (assessment.xpEarned > 0) {
      addXP(assessment.xpEarned);
    }

    return result;
  }

  if (input.action === "generate_review") {
    const objectives = (input.payload.objectives as string[]) ?? ["Understand the core concepts"];
    const system = buildReviewPrompt(context, topic, objectives);

    return runAgent({
      agent: "minerva",
      action: "generate_review",
      prompt: `Generate spaced-repetition review cards for the topic: "${topic}". Create flashcards testing the key concepts from the learning objectives.`,
      system,
      tools: minervaTools,
      outputSchema: ReviewGenerationSchema,
      activityMessage: `Generated review cards for "${topic}"`,
    });
  }

  // Default: validate_lab or unknown action
  return {
    agent: "minerva",
    action: input.action,
    data: { message: `Action "${input.action}" not yet implemented` },
    activityMessage: `Unhandled action: ${input.action}`,
  };
}
