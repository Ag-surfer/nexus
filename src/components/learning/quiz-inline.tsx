"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Loader2, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuiz } from "./use-quiz";
import { QuizResults } from "./quiz-results";

interface QuizInlineProps {
  pathId: string;
  lessonId: string;
  topic: string;
  objectives: string[];
  onComplete: (score: number) => void;
}

export function QuizInline({ pathId, lessonId, topic, objectives, onComplete }: QuizInlineProps) {
  const { quiz, answers, assessment, phase, error, generateQuiz, setAnswer, submitAnswers } = useQuiz();
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (phase === "idle") {
      generateQuiz(topic, objectives, pathId, lessonId);
    }
    // Only run on mount — topic/objectives/pathId/lessonId are stable props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <Loader2 className="h-6 w-6 text-garden-violet animate-spin" />
        <p className="text-sm text-garden-text-muted">MINERVA is preparing your quiz...</p>
      </div>
    );
  }

  if (phase === "results" && assessment) {
    return <QuizResults assessment={assessment} onContinue={() => onComplete(assessment.score)} />;
  }

  if (!quiz || phase === "idle") {
    return error ? (
      <p className="text-sm text-garden-rose">{error}</p>
    ) : null;
  }

  const allAnswered = quiz.questions.every((q) => answers[q.id]?.trim());

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Brain className="h-4 w-4 text-garden-violet" />
        <span className="font-mono text-xs text-garden-violet uppercase tracking-wider">
          {quiz.topic} · {quiz.questions.length} questions
        </span>
      </div>

      {quiz.questions.map((q, i) => (
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="rounded-xl bg-garden-bg-deep p-4"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <p className="text-sm font-medium text-garden-text">
              <span className="text-garden-text-muted mr-2">{i + 1}.</span>
              {q.question}
            </p>
            <button
              onClick={() => setShowHints((s) => ({ ...s, [q.id]: !s[q.id] }))}
              className="shrink-0 text-garden-text-faint hover:text-garden-gold transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>

          {showHints[q.id] && (
            <p className="text-xs text-garden-gold mb-3 italic">{q.hint}</p>
          )}

          {/* MCQ */}
          {q.type === "mcq" && q.options && (
            <div className="space-y-2">
              {q.options.map((option) => (
                <label
                  key={option}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition-colors",
                    answers[q.id] === option
                      ? "bg-garden-gold-soft border border-garden-gold/30"
                      : "hover:bg-garden-surface-hover",
                  )}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === option}
                    onChange={() => setAnswer(q.id, option)}
                    className="sr-only"
                  />
                  <span className={cn(
                    "h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center",
                    answers[q.id] === option ? "border-garden-gold" : "border-garden-border",
                  )}>
                    {answers[q.id] === option && (
                      <span className="h-2 w-2 rounded-full bg-garden-gold" />
                    )}
                  </span>
                  <span className="text-sm text-garden-text">{option}</span>
                </label>
              ))}
            </div>
          )}

          {/* Fill blank */}
          {q.type === "fill_blank" && (
            <input
              value={answers[q.id] ?? ""}
              onChange={(e) => setAnswer(q.id, e.target.value)}
              placeholder="Type your answer..."
              className={cn(
                "w-full rounded-lg px-3 py-2 text-sm",
                "bg-garden-surface border border-garden-border-subtle",
                "text-garden-text placeholder:text-garden-text-faint",
                "focus:outline-none focus:border-garden-gold/50",
              )}
            />
          )}

          {/* Free response */}
          {(q.type === "free_response" || q.type === "code_challenge") && (
            <textarea
              value={answers[q.id] ?? ""}
              onChange={(e) => setAnswer(q.id, e.target.value)}
              placeholder={q.type === "code_challenge" ? "Write your code..." : "Type your answer..."}
              rows={3}
              className={cn(
                "w-full resize-none rounded-lg px-3 py-2 text-sm",
                q.type === "code_challenge" ? "font-mono" : "font-sans",
                "bg-garden-surface border border-garden-border-subtle",
                "text-garden-text placeholder:text-garden-text-faint",
                "focus:outline-none focus:border-garden-gold/50",
              )}
            />
          )}
        </motion.div>
      ))}

      <div className="flex justify-end">
        <button
          onClick={submitAnswers}
          disabled={!allAnswered || phase === "assessing"}
          className={cn(
            "flex items-center gap-2 rounded-xl px-5 py-2.5",
            "bg-garden-violet text-white text-sm font-medium",
            "hover:opacity-90 transition-opacity",
            "disabled:opacity-50 disabled:cursor-not-allowed",
          )}
        >
          {phase === "assessing" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              MINERVA is grading...
            </>
          ) : (
            "Submit Quiz"
          )}
        </button>
      </div>

      {error && <p className="text-xs text-garden-rose">{error}</p>}
    </div>
  );
}
