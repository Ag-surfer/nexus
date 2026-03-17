"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseMarkdown } from "@/lib/markdown";
import type { ChatMessage } from "./use-chat";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  className?: string;
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl overflow-hidden border border-garden-border my-2">
      {/* Code block header bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-garden-bg-deep border-b border-garden-border-subtle">
        <span className="font-mono text-[10px] text-garden-text-faint uppercase tracking-wider">
          {language ?? "code"}
        </span>
        <button
          onClick={handleCopy}
          className={cn(
            "flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors",
            "text-garden-text-faint hover:text-garden-text",
            "focus:outline-none focus-visible:ring-1 focus-visible:ring-garden-gold/40",
          )}
          aria-label="Copy code"
        >
          {copied ? (
            <Check className="h-3 w-3 text-garden-green" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          <span className="font-mono text-[9px]">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto bg-garden-bg-deep">
        <code className="font-mono text-xs text-garden-cyan leading-relaxed">{code}</code>
      </pre>
    </div>
  );
}

export function ChatMessageBubble({ message, className }: ChatMessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 12, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className={cn("flex justify-end", className)}
      >
        <div
          className={cn(
            "max-w-[82%] rounded-2xl rounded-br-md px-4 py-3",
            "bg-garden-surface-raised border border-garden-border",
            "text-garden-text text-sm leading-relaxed",
          )}
        >
          {message.content}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.28 }}
      className={cn("flex items-start gap-2.5", className)}
    >
      {/* SOCRATES mini avatar */}
      <div
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full mt-0.5",
          "bg-garden-green/15 border border-garden-green/25",
        )}
      >
        <span className="font-mono text-[9px] font-bold text-garden-green">S</span>
      </div>

      {/* Message bubble with left accent border */}
      <div
        className={cn(
          "max-w-[88%] rounded-2xl rounded-tl-md px-4 py-3",
          "bg-garden-surface border-l-2 border-l-garden-green/40 border border-garden-border-subtle",
          "text-garden-text text-sm leading-relaxed",
        )}
      >
        <AssistantContent content={message.content} />
      </div>
    </motion.div>
  );
}

function AssistantContent({ content }: { content: string }) {
  // Split content on fenced code blocks to render them specially
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-1">
      {parts.map((part, i) => {
        const codeMatch = part.match(/^```(\w*)\n?([\s\S]*?)```$/);
        if (codeMatch) {
          const [, lang, code] = codeMatch;
          return <CodeBlock key={i} code={code.trim()} language={lang || undefined} />;
        }

        if (!part.trim()) return null;

        // Render the text with markdown — bold tokens get garden-gold treatment
        return (
          <div
            key={i}
            className={cn(
              "prose-sm leading-relaxed",
              // Target bold elements rendered by parseMarkdown via CSS
              "[&_strong]:text-garden-gold [&_strong]:font-semibold",
              "[&_code]:font-mono [&_code]:text-xs [&_code]:text-garden-cyan",
              "[&_code]:bg-garden-bg-deep [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded",
            )}
          >
            {parseMarkdown(part)}
          </div>
        );
      })}
    </div>
  );
}
