import { z } from "zod/v4";

export const ResearchSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
  sources: z.array(z.string()),
});

export const ResearchNoteSchema = z.object({
  title: z.string(),
  summary: z.string(),
  sections: z.array(ResearchSectionSchema).min(1),
  keyTakeaways: z.array(z.string()).min(3).max(7),
  relatedTopics: z.array(z.string()),
  confidence: z.number().min(0).max(100),
});

export type ResearchSection = z.infer<typeof ResearchSectionSchema>;
export type ResearchNote = z.infer<typeof ResearchNoteSchema>;

// ---------------------------------------------------------------------------
// Grokpedia article schema — used by the synthesize_article action
// ---------------------------------------------------------------------------

export const GrokpediaArticleSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
  citations: z.array(z.number()), // indices into the sources array, 1-based
});

export const GrokpediaArticleSchema = z.object({
  title: z.string(),
  slug: z.string(), // kebab-case, URL-safe
  summary: z.string(),
  sections: z.array(GrokpediaArticleSectionSchema).min(2),
  relatedTopics: z.array(z.string()), // used as [[wikilink]] suggestions
  confidence: z.number().min(0).max(100),
  domain: z.string().nullable(),
  tags: z.array(z.string()),
});

export type GrokpediaArticleSection = z.infer<typeof GrokpediaArticleSectionSchema>;
export type GrokpediaArticle = z.infer<typeof GrokpediaArticleSchema>;
