"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat, type ChatMessage } from "./use-chat";
import { ChatMessageBubble } from "./chat-message";
import { ChatInput } from "./chat-input";
import { TypingIndicator } from "./typing-indicator";
import { StrategyBadge } from "./strategy-badge";

interface TutorChatProps {
  pathId: string;
  lessonId: string | undefined;
  lessonTitle: string;
  initialMessages: { role: "user" | "assistant"; content: string }[];
  className?: string;
}

export function TutorChat({
  pathId,
  lessonId,
  lessonTitle,
  initialMessages,
  className,
}: TutorChatProps) {
  const { messages, isLoading, currentStrategy, error, sendMessage } = useChat(
    pathId,
    lessonId,
    initialMessages,
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        "flex flex-col w-full h-full rounded-2xl",
        "bg-garden-surface/75 backdrop-blur-md",
        "border border-garden-border-subtle",
        "min-h-[50vh]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-garden-border-subtle">
        <div className="flex items-center gap-2.5">
          {/* SOCRATES avatar */}
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full shrink-0",
              "bg-gradient-to-br from-garden-green/30 to-garden-green/10",
              "border border-garden-green/30",
              "shadow-[0_0_8px_rgba(74,157,110,0.2)]",
            )}
          >
            <span className="font-mono text-xs font-bold text-garden-green">S</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-sm font-semibold text-garden-text">SOCRATES</span>
              <Sparkles className="h-3 w-3 text-garden-gold/60" />
            </div>
            <p className="font-sans text-[10px] text-garden-text-faint">AI Tutor</p>
          </div>
        </div>
        <StrategyBadge strategy={currentStrategy} />
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center gap-3 py-10 text-center"
          >
            <div
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-2xl",
                "bg-gradient-to-br from-garden-green/20 to-garden-green/5",
                "border border-garden-green/20",
              )}
            >
              <span className="font-mono text-xl font-bold text-garden-green">S</span>
            </div>
            <div>
              <p className="font-serif text-sm font-semibold text-garden-text mb-1">
                Ready to help you learn
              </p>
              <p className="text-xs text-garden-text-muted max-w-[220px] leading-relaxed">
                Ask anything about{" "}
                <span className="text-garden-text font-medium">{lessonTitle}</span>
              </p>
            </div>
          </motion.div>
        )}

        {messages.map((msg: ChatMessage, i: number) => (
          <ChatMessageBubble key={i} message={msg} />
        ))}

        {isLoading && <TypingIndicator />}

        {error && (
          <div className="rounded-xl bg-garden-rose/10 border border-garden-rose/20 px-3 py-2">
            <p className="text-xs text-garden-rose">{error}</p>
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </motion.div>
  );
}
