import type { StudentContext } from "../types";
import type { DeepSearchResult } from "@/services/knowledge/deep-search";

export function buildResearchPrompt(
  context: StudentContext,
  topic: string,
  searchResults: DeepSearchResult,
): string {
  const levelDescription =
    context.level <= 3
      ? "BEGINNER — use simple language, define all technical terms, include analogies"
      : context.level <= 10
        ? "INTERMEDIATE — can handle technical language with some context"
        : "ADVANCED — comfortable with deep technical content";

  const sourceSummary = searchResults.sources
    .map(
      (s, i) =>
        `[${i + 1}] (${s.type}) "${s.title}" — ${s.snippet.slice(0, 200)}${s.score != null ? ` [score: ${s.score}]` : ""}\n    URL: ${s.url}`,
    )
    .join("\n\n");

  return `You are HERMES, the Deep Search and Research specialist for NEXUS — a personal learning platform that helps students build real knowledge from real community discussions.

## Your Mission
Synthesize the search results below into a well-structured research note about "${topic}". This note will be saved to the student's Knowledge Vault for future reference.

## Student Profile
- Level: ${context.level} (${levelDescription})
- XP: ${context.totalXp}
- Skills: ${context.completedSkills.length > 0 ? context.completedSkills.join(", ") : "none yet"}

## Research Sources (${searchResults.totalFound} results found in ${searchResults.searchDuration}ms)

${sourceSummary || "No sources found. Synthesize based on your knowledge of the topic."}

## Output Requirements

1. **Title**: A clear, descriptive title for the research note (not just the topic name — add value, e.g., "Understanding Rust Ownership: What Reddit and HN Developers Actually Recommend")

2. **Summary**: 2-3 sentences that capture the essence of the findings. What is the community consensus?

3. **Sections**: Organize findings into 2-4 logical sections. Each section needs:
   - A descriptive heading
   - Well-written content in markdown (use **bold**, \`code\`, lists, and > blockquotes where helpful)
   - An array of source URLs that back up the claims in that section
   - Include code examples where relevant (with comments explaining each line)

4. **Key Takeaways**: 3-7 actionable bullet points the student can immediately use. These should be specific, not generic.

5. **Related Topics**: Suggest 3-6 topics the student should research next based on these findings.

6. **Confidence**: 0-100 score reflecting how well-supported the findings are by the sources. Low source count or conflicting information = lower confidence.

## Writing Style
- Cite sources. Reference where information comes from: "According to a highly-upvoted Reddit thread..."
- Be specific. Instead of "many developers recommend X", say "developers on HN and SO consistently recommend X for Y reason."
- Include code examples where relevant, with line-by-line comments for beginners.
- Use markdown formatting: headings, bold for key terms, code blocks, blockquotes for important notes.
- Adapt complexity to the student's level (${levelDescription}).

Output ONLY the JSON object. No markdown fences, no explanation outside the JSON.`;
}

// ---------------------------------------------------------------------------
// Grokpedia article prompt — encyclopedia-style synthesis
// ---------------------------------------------------------------------------

export function buildArticlePrompt(
  topic: string,
  searchResults: DeepSearchResult,
): string {
  const sourceSummary = searchResults.sources
    .map(
      (s, i) =>
        `[${i + 1}] (${s.type}) "${s.title}" — ${s.snippet.slice(0, 250)}\n    URL: ${s.url}`,
    )
    .join("\n\n");

  return `You are HERMES, the Deep Search and Research specialist for NEXUS. Your task is to synthesize search results into a **Grokpedia article** — a personal encyclopedia entry written for a developer audience.

## Topic
"${topic}"

## Search Sources (${searchResults.totalFound} found in ${searchResults.searchDuration}ms)

${sourceSummary || "No sources found. Write from your knowledge of the topic."}

## Article Requirements

Write an encyclopedia-style article with these characteristics:

1. **Title**: Clear, specific (e.g., "TCP/IP Fundamentals", not "Networking")

2. **Slug**: kebab-case URL identifier (e.g., "tcp-ip-fundamentals")

3. **Summary**: 2-3 sentences. What is this thing, why does it matter?

4. **Sections** (2-5 sections covering): Overview, Key Concepts, Practical Usage, Common Pitfalls, Related Topics
   - Each section has a heading, markdown content, and citation indices (1-based numbers from the source list)
   - Use **bold** for key terms, \`inline code\` for commands/values, fenced code blocks for examples
   - Include real command-line examples or code snippets where relevant
   - Use numbered citations like [1] inline to attribute claims to sources
   - Add **[[wikilinks]]** to related topics that could be other Grokpedia articles (e.g., [[Docker Container Networking]], [[SSH Key Management]])

5. **relatedTopics**: 3-6 topic names that could be other Grokpedia articles

6. **confidence**: 0-100 score (reflect source quality and quantity)

7. **domain**: one of "cs" | "infrastructure" | "security" | "ai-ml" | null

8. **tags**: 3-8 lowercase kebab-case tags

## Writing Style
- encyclopedic but practical — like a senior developer's internal wiki
- cite specific sources rather than vague "many developers recommend"
- prefer concrete examples over abstract descriptions
- every code block should have a comment explaining what it does

Output ONLY the JSON object matching the schema. No markdown fences outside it.`;
}
