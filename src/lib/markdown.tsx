import React from "react";
import { highlightCode } from "./syntax-highlight";

export function parseMarkdown(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const codeContent = codeLines.join("\n");
      elements.push(
        <div key={elements.length} className="relative group my-4">
          {lang && (
            <div className="flex items-center justify-between px-4 py-1.5 rounded-t-xl bg-garden-bg-deep/80 border border-b-0 border-garden-border-subtle">
              <span className="font-mono text-[10px] text-garden-text-faint uppercase tracking-wider">
                {lang}
              </span>
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-garden-rose/50" />
                <span className="w-2 h-2 rounded-full bg-garden-gold/50" />
                <span className="w-2 h-2 rounded-full bg-garden-green/50" />
              </div>
            </div>
          )}
          <pre className={`${lang ? "rounded-b-xl" : "rounded-xl"} bg-garden-bg-deep border border-garden-border-subtle p-4 overflow-x-auto`}>
            <code className="font-mono text-[13px] leading-relaxed">
              {lang ? highlightCode(codeContent, lang) : codeContent}
            </code>
          </pre>
        </div>,
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingClasses: Record<number, string> = {
        1: "font-serif text-xl font-bold text-garden-text mt-6 mb-3 pb-2 border-b border-garden-border-subtle",
        2: "font-serif text-lg font-bold text-garden-text mt-5 mb-2 flex items-center gap-2 before:content-[''] before:w-1 before:h-5 before:rounded-full before:bg-garden-gold",
        3: "font-serif text-base font-semibold text-garden-text mt-4 mb-2",
        4: "font-sans text-sm font-semibold text-garden-text mt-3 mb-1.5",
        5: "font-sans text-xs font-semibold text-garden-text-muted mt-3 mb-1 uppercase tracking-wider",
        6: "font-sans text-xs font-medium text-garden-text-faint mt-2 mb-1 uppercase tracking-wider",
      };
      const cls = headingClasses[level] ?? headingClasses[3];
      elements.push(
        level === 1 ? <h1 key={elements.length} className={cls}>{inlineFormat(headingText)}</h1> :
        level === 2 ? <h2 key={elements.length} className={cls}>{inlineFormat(headingText)}</h2> :
        level === 3 ? <h3 key={elements.length} className={cls}>{inlineFormat(headingText)}</h3> :
        level === 4 ? <h4 key={elements.length} className={cls}>{inlineFormat(headingText)}</h4> :
        level === 5 ? <h5 key={elements.length} className={cls}>{inlineFormat(headingText)}</h5> :
        <h6 key={elements.length} className={cls}>{inlineFormat(headingText)}</h6>,
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (line.match(/^[-*_]{3,}\s*$/)) {
      elements.push(
        <hr key={elements.length} className="my-4 border-garden-border-subtle" />,
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={elements.length}
          className="my-3 pl-4 border-l-2 border-garden-gold/30 text-garden-text-muted italic"
        >
          {quoteLines.map((ql, qi) => (
            <p key={qi} className="text-sm leading-relaxed">
              {inlineFormat(ql)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Ordered list
    if (line.match(/^\d+\.\s/)) {
      const listItems: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^\d+\.\s/)) {
        listItems.push(
          <li key={listItems.length} className="text-sm text-garden-text-muted leading-relaxed">
            {inlineFormat(lines[i].replace(/^\d+\.\s/, ""))}
          </li>,
        );
        i++;
      }
      elements.push(
        <ol key={elements.length} className="my-2 ml-4 list-decimal space-y-1">
          {listItems}
        </ol>,
      );
      continue;
    }

    // Unordered list
    if (line.match(/^[-*+]\s/)) {
      const listItems: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^[-*+]\s/)) {
        listItems.push(
          <li key={listItems.length} className="text-sm text-garden-text-muted leading-relaxed">
            {inlineFormat(lines[i].replace(/^[-*+]\s/, ""))}
          </li>,
        );
        i++;
      }
      elements.push(
        <ul key={elements.length} className="my-2 ml-4 list-disc space-y-1">
          {listItems}
        </ul>,
      );
      continue;
    }

    // Task list (checkbox)
    if (line.match(/^[-*]\s\[[ x]\]\s/)) {
      const taskItems: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^[-*]\s\[[ x]\]\s/)) {
        const checked = lines[i].includes("[x]");
        const text = lines[i].replace(/^[-*]\s\[[ x]\]\s/, "");
        taskItems.push(
          <li key={taskItems.length} className="flex items-start gap-2 text-sm leading-relaxed">
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${checked ? "bg-garden-green/20 border-garden-green/40 text-garden-green" : "border-garden-border bg-garden-surface"}`}>
              {checked && <span className="text-[10px]">&#10003;</span>}
            </span>
            <span className={checked ? "text-garden-text-muted line-through" : "text-garden-text-muted"}>
              {inlineFormat(text)}
            </span>
          </li>,
        );
        i++;
      }
      elements.push(
        <ul key={elements.length} className="my-2 space-y-1.5">
          {taskItems}
        </ul>,
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={elements.length} className="my-1.5 text-sm text-garden-text-muted leading-relaxed">
        {inlineFormat(line)}
      </p>,
    );
    i++;
  }

  return elements;
}

function inlineFormat(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Wikilink [[title]]
    const wikilinkMatch = remaining.match(/\[\[([^\]]+)\]\]/);
    // Markdown link [text](url)
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
    // Bold
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    // Italic
    const italicMatch = remaining.match(/(?<!\*)\*([^*]+)\*(?!\*)/);
    // Strikethrough
    const strikeMatch = remaining.match(/~~(.+?)~~/);
    // Inline code
    const codeMatch = remaining.match(/`([^`]+)`/);

    const matches = [
      wikilinkMatch ? { idx: wikilinkMatch.index!, len: wikilinkMatch[0].length, node: <span key={key++} className="inline-flex items-center gap-0.5 rounded bg-garden-violet/10 border border-garden-violet/20 px-1.5 py-0.5 font-sans text-xs text-garden-violet cursor-pointer hover:bg-garden-violet/20 transition-colors">{wikilinkMatch[1]}</span> } : null,
      linkMatch ? { idx: linkMatch.index!, len: linkMatch[0].length, node: <a key={key++} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-garden-gold underline decoration-garden-gold/30 hover:decoration-garden-gold transition-colors">{linkMatch[1]}</a> } : null,
      boldMatch ? { idx: boldMatch.index!, len: boldMatch[0].length, node: <strong key={key++} className="font-semibold text-garden-text">{boldMatch[1]}</strong> } : null,
      italicMatch ? { idx: italicMatch.index!, len: italicMatch[0].length, node: <em key={key++} className="italic text-garden-text-muted">{italicMatch[1]}</em> } : null,
      strikeMatch ? { idx: strikeMatch.index!, len: strikeMatch[0].length, node: <del key={key++} className="text-garden-text-faint line-through">{strikeMatch[1]}</del> } : null,
      codeMatch ? { idx: codeMatch.index!, len: codeMatch[0].length, node: <code key={key++} className="rounded-md bg-garden-bg-deep border border-garden-border-subtle px-1.5 py-0.5 font-mono text-xs text-garden-gold">{codeMatch[1]}</code> } : null,
    ].filter(Boolean).sort((a, b) => a!.idx - b!.idx);

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    const first = matches[0]!;
    if (first.idx > 0) {
      parts.push(remaining.slice(0, first.idx));
    }
    parts.push(first.node);
    remaining = remaining.slice(first.idx + first.len);
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}
