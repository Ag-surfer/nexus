"use client";

import { useState, useCallback } from "react";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  strategy?: string;
}

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  currentStrategy: string;
  error: string | null;
  quizSignal: boolean;
}

interface StreamDoneEvent {
  type: "done";
  strategy?: string;
  nextAction?: string;
}

interface StreamDeltaEvent {
  type: "delta";
  content: string;
}

interface StreamErrorEvent {
  type: "error";
  message?: string;
}

type StreamEvent = StreamDeltaEvent | StreamDoneEvent | StreamErrorEvent;

export function useChat(
  pathId: string,
  lessonId: string | undefined,
  initialMessages: ChatMessage[] = [],
) {
  const [state, setState] = useState<ChatState>({
    messages: initialMessages,
    isLoading: false,
    currentStrategy: "analogy_first",
    error: null,
    quizSignal: false,
  });

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || state.isLoading) return;

      const userMsg: ChatMessage = { role: "user", content: text };
      // Append user message and a blank assistant message placeholder
      setState((s) => ({
        ...s,
        messages: [...s.messages, userMsg, { role: "assistant", content: "" }],
        isLoading: true,
        error: null,
        quizSignal: false,
      }));

      try {
        const res = await fetch("/api/agents/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "chat",
            payload: { pathId, lessonId, message: text },
          }),
        });

        if (!res.ok || !res.body) {
          throw new Error("Stream request failed");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          // Keep last incomplete line in the buffer
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (!raw) continue;

            let event: StreamEvent;
            try {
              event = JSON.parse(raw) as StreamEvent;
            } catch {
              continue;
            }

            if (event.type === "delta") {
              // Extract content before the setState closure to preserve narrowing
              const token = (event as StreamDeltaEvent).content;
              setState((s) => {
                const updated = [...s.messages];
                const last = updated[updated.length - 1];
                if (last?.role === "assistant") {
                  updated[updated.length - 1] = {
                    ...last,
                    content: last.content + token,
                  };
                }
                return { ...s, messages: updated };
              });
            } else if (event.type === "done") {
              const doneEvt = event as StreamDoneEvent;
              setState((s) => {
                const updated = [...s.messages];
                const last = updated[updated.length - 1];
                if (last?.role === "assistant" && doneEvt.strategy) {
                  updated[updated.length - 1] = {
                    ...last,
                    strategy: doneEvt.strategy,
                  };
                }
                return {
                  ...s,
                  messages: updated,
                  isLoading: false,
                  currentStrategy: doneEvt.strategy ?? s.currentStrategy,
                  quizSignal: doneEvt.nextAction === "quiz",
                };
              });
            } else if (event.type === "error") {
              throw new Error((event as StreamErrorEvent).message ?? "Stream error");
            }
          }
        }

        // Ensure loading is cleared if done event was not received
        setState((s) => (s.isLoading ? { ...s, isLoading: false } : s));
      } catch (err) {
        setState((s) => ({
          ...s,
          isLoading: false,
          // Remove blank placeholder assistant message on error
          messages: s.messages.filter(
            (m, i) => !(i === s.messages.length - 1 && m.role === "assistant" && !m.content),
          ),
          error: err instanceof Error ? err.message : "Something went wrong",
        }));
      }
    },
    [pathId, lessonId, state.isLoading],
  );

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    currentStrategy: state.currentStrategy,
    error: state.error,
    quizSignal: state.quizSignal,
    sendMessage,
  };
}
