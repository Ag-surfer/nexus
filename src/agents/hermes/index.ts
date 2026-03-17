import type { AgentInput, AgentOutput } from "../types";
import { buildStudentContext } from "../context";
import { runAgent } from "../runner";
import { buildResearchPrompt, buildArticlePrompt } from "./prompt";
import {
  ResearchNoteSchema,
  GrokpediaArticleSchema,
  type ResearchNote,
  type GrokpediaArticle,
} from "./schema";
import { hermesTools } from "./tools";
import { deepSearch } from "@/services/knowledge/deep-search";
import { createNote } from "@/services/db/queries/notes";
import { createArticle, createSources } from "@/services/grokpedia/queries";
import { detectAndCreateBacklinks } from "@/services/grokpedia/backlinks";
import { v4 as uuid } from "uuid";

export async function invokeSynthesizeArticle(input: AgentInput): Promise<AgentOutput> {
  const topic =
    (input.payload.topic as string) ??
    (input.payload.query as string) ??
    "general topic";

  // Deep search to gather sources for the article
  const searchResults = await deepSearch(topic);

  const system = buildArticlePrompt(topic, searchResults);

  const result = await runAgent({
    agent: "hermes",
    action: input.action,
    prompt: `Write a Grokpedia encyclopedia article about: "${topic}". Use the sources provided in the system prompt.`,
    system,
    tools: hermesTools,
    outputSchema: GrokpediaArticleSchema,
    activityMessage: `Synthesized Grokpedia article: "${topic}"`,
  });

  const article = result.data as GrokpediaArticle;
  const articleId = uuid();
  const now = new Date().toISOString();

  // Assemble the full markdown content from sections
  const content = article.sections
    .map((s) => `## ${s.heading}\n\n${s.content}`)
    .join("\n\n");

  // Persist to database
  const saved = createArticle({
    id: articleId,
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    content,
    domain: article.domain,
    tags: article.tags,
    status: "published",
    confidence: article.confidence,
    sourceCount: 0,
    viewCount: 0,
    generatedBy: "hermes",
    createdAt: now,
    updatedAt: now,
  });

  // Save sources derived from search results
  const sourceInputs = searchResults.sources.slice(0, 10).map((s, i) => ({
    url: s.url,
    title: s.title,
    siteName: s.name,
    snippet: s.snippet,
    sourceType: s.type,
    fetchedAt: s.date ?? now,
    citationIndex: i + 1,
  }));
  createSources(articleId, sourceInputs);

  // Detect [[wikilinks]] and create backlink records
  detectAndCreateBacklinks(articleId, content);

  return {
    ...result,
    data: {
      ...(result.data as Record<string, unknown>),
      articleId: saved.id,
      slug: saved.slug,
      searchMeta: {
        totalSources: searchResults.totalFound,
        searchDuration: searchResults.searchDuration,
      },
    },
  };
}

export async function invokeHermes(input: AgentInput): Promise<AgentOutput> {
  if (input.action === "synthesize_article") {
    return invokeSynthesizeArticle(input);
  }

  const topic =
    (input.payload.topic as string) ??
    (input.payload.query as string) ??
    (input.payload.concept as string) ??
    "general topic";
  const requestedSources = input.payload.sources as string[] | undefined;
  const autoSave = (input.payload.autoSave as boolean) ?? true;
  const pathId = input.payload.pathId as string | undefined;

  const context = buildStudentContext(pathId);

  // Run deep search to gather sources before calling the agent
  const searchResults = await deepSearch(topic, requestedSources);

  const system = buildResearchPrompt(context, topic, searchResults);

  const result = await runAgent({
    agent: "hermes",
    action: input.action,
    prompt: `Research and synthesize findings about: "${topic}". Create a comprehensive, well-sourced research note from the search results provided in the system prompt.`,
    system,
    tools: hermesTools,
    outputSchema: ResearchNoteSchema,
    activityMessage: `Researched "${topic}" (${searchResults.totalFound} sources found)`,
  });

  // Auto-save the research as a note in the Knowledge Vault
  let noteId: string | undefined;
  if (autoSave) {
    const research = result.data as ResearchNote;
    if (research.title) {
      const id = uuid();
      const markdownContent = formatResearchAsMarkdown(research);
      createNote({
        id,
        lessonId: null,
        pathId: pathId ?? null,
        title: research.title,
        content: markdownContent,
        type: "note",
        tags: research.relatedTopics.slice(0, 5),
        confidence: research.confidence,
      });
      noteId = id;
    }
  }

  // Attach noteId and sources metadata to the output
  return {
    ...result,
    data: {
      ...(result.data as Record<string, unknown>),
      noteId,
      searchMeta: {
        totalSources: searchResults.totalFound,
        searchDuration: searchResults.searchDuration,
        sourceTypes: [...new Set(searchResults.sources.map((s) => s.type))],
      },
    },
  };
}

/**
 * Format a ResearchNote into readable markdown for the Knowledge Vault.
 */
function formatResearchAsMarkdown(research: ResearchNote): string {
  const lines: string[] = [];

  lines.push(`> ${research.summary}`);
  lines.push("");

  for (const section of research.sections) {
    lines.push(`## ${section.heading}`);
    lines.push("");
    lines.push(section.content);
    lines.push("");
    if (section.sources.length > 0) {
      lines.push("**Sources:**");
      for (const source of section.sources) {
        lines.push(`- ${source}`);
      }
      lines.push("");
    }
  }

  lines.push("## Key Takeaways");
  lines.push("");
  for (const takeaway of research.keyTakeaways) {
    lines.push(`- ${takeaway}`);
  }
  lines.push("");

  if (research.relatedTopics.length > 0) {
    lines.push("## Related Topics");
    lines.push("");
    lines.push(research.relatedTopics.map((t) => `[[${t}]]`).join(" | "));
    lines.push("");
  }

  lines.push(`---`);
  lines.push(`*Confidence: ${research.confidence}/100 | Generated by HERMES Deep Search*`);

  return lines.join("\n");
}
