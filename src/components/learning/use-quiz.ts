"use client";

import { useState, useCallback } from "react";

interface Question {
  id: string;
  type: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  difficulty: number;
}

interface Quiz {
  topic: string;
  questions: Question[];
  passingScore: number;
}

interface Assessment {
  score: number;
  passed: boolean;
  feedback: string;
  strengths: string[];
  improvements: string[];
  xpEarned: number;
}

type Phase = "idle" | "loading" | "answering" | "assessing" | "results";

export function useQuiz() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  const generateQuiz = useCallback(async (topic: string, objectives: string[], pathId?: string, lessonId?: string) => {
    setPhase("loading");
    setError(null);

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quiz",
          payload: { topic, objectives, pathId, lessonId },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate quiz");

      setQuiz(data.data as Quiz);
      setAnswers({});
      setAssessment(null);
      setPhase("answering");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPhase("idle");
    }
  }, []);

  const setAnswer = useCallback((questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const submitAnswers = useCallback(async () => {
    if (!quiz) return;
    setPhase("assessing");
    setError(null);

    try {
      const answerList = quiz.questions.map((q) => ({
        questionId: q.id,
        answer: answers[q.id] ?? "",
      }));

      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assess",
          payload: { answers: answerList, quiz },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to assess");

      setAssessment(data.data as Assessment);
      setPhase("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPhase("answering");
    }
  }, [quiz, answers]);

  const reset = useCallback(() => {
    setQuiz(null);
    setAnswers({});
    setAssessment(null);
    setPhase("idle");
    setError(null);
  }, []);

  return {
    quiz,
    answers,
    assessment,
    phase,
    error,
    generateQuiz,
    setAnswer,
    submitAnswers,
    reset,
  };
}
