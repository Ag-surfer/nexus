import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod/v4";
import type { AgentName, AgentOutput } from "./types";
import { logAgentActivity } from "@/services/db/queries/activity";
import { generateSmartDiagram } from "@/services/diagrams/generator";

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => unknown;
}

export interface RunConfig {
  agent: AgentName;
  action: string;
  prompt: string;
  system: string;
  tools?: ToolDefinition[];
  outputSchema: z.ZodType;
  maxTurns?: number;
  activityMessage: string;
}

export async function runAgent(config: RunConfig): Promise<AgentOutput> {
  const { agent, action, prompt, system, tools = [], outputSchema, maxTurns = 8, activityMessage } = config;

  if (!process.env.ANTHROPIC_API_KEY) {
    // Extract concept from prompt for context-aware mock diagrams
    const conceptMatch = prompt.match(/(?:visualizes?|for|about|topic)[:\s]+"?([^"]+)"?/i)
      ?? prompt.match(/"([^"]+)"/);
    if (conceptMatch) lastPromptConcept = conceptMatch[1];

    logAgentActivity(agent, action, JSON.stringify({ mock: true, message: activityMessage }));
    return {
      agent,
      action,
      data: getMockOutput(agent, action),
      activityMessage: `[mock] ${activityMessage}`,
    };
  }

  const client = new Anthropic();
  const sdkTools: Anthropic.Tool[] = tools.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.input_schema as Anthropic.Tool.InputSchema,
  }));

  const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
  let turns = 0;

  try {
    while (turns < maxTurns) {
      turns++;
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system,
        messages,
        tools: sdkTools.length > 0 ? sdkTools : undefined,
      });

      if (response.stop_reason === "tool_use") {
        const assistantContent = response.content;
        messages.push({ role: "assistant", content: assistantContent });

        const toolResults: Anthropic.ToolResultBlockParam[] = [];
        for (const block of assistantContent) {
          if (block.type === "tool_use") {
            const tool = tools.find((t) => t.name === block.name);
            const result = tool ? tool.execute(block.input as Record<string, unknown>) : { error: "Unknown tool" };
            toolResults.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(result) });
          }
        }
        messages.push({ role: "user", content: toolResults });
        continue;
      }

      // Extract text response and parse JSON
      const textBlock = response.content.find((b) => b.type === "text");
      if (!textBlock || textBlock.type !== "text") {
        throw new Error("No text response from agent");
      }

      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in agent response");
      }

      const parsed = JSON.parse(jsonMatch[0]);
      const validated = outputSchema.parse(parsed);

      logAgentActivity(agent, action, JSON.stringify({ success: true, message: activityMessage }));
      return { agent, action, data: validated, activityMessage };
    }

    throw new Error(`Agent ${agent} exceeded max turns (${maxTurns})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logAgentActivity(agent, action, JSON.stringify({ error: true, message }));
    return {
      agent,
      action,
      data: getMockOutput(agent, action),
      activityMessage: `[fallback] ${activityMessage}: ${message}`,
    };
  }
}

// Track the last prompt for context-aware mock output
let lastPromptConcept = "";

function getMockOutput(agent: AgentName, action: string): unknown {
  switch (agent) {
    case "atlas":
      return {
        title: "Introduction to the Topic",
        domain: "cs",
        difficulty: 1,
        estimatedHours: 10,
        prerequisites: [],
        lessons: Array.from({ length: 8 }, (_, i) => ({
          id: `lesson-${i + 1}`,
          order: i + 1,
          title: `Lesson ${i + 1}: ${["Core Concepts", "First Steps", "Building Blocks", "Practice Lab", "Deep Dive", "Advanced Patterns", "Integration Lab", "Checkpoint Quiz"][i]}`,
          type: (["concept", "tutorial", "concept", "lab", "concept", "tutorial", "lab", "quiz"] as const)[i],
          estimatedMinutes: [30, 45, 30, 60, 30, 45, 60, 20][i],
          objectives: ["Understand the fundamentals", "Apply concepts in practice"],
          xpReward: [50, 75, 50, 200, 50, 75, 200, 150][i],
        })),
        summary: "A comprehensive learning path covering fundamentals to advanced topics.",
      };
    case "socrates":
      return {
        message: "Welcome! Let's explore this topic together. Think of it like building with LEGO blocks — each concept snaps onto the last one.\n\nBefore we dive in, let me ask: have you ever written any code before, even a simple \"Hello, World\"?",
        strategy: "analogy_first",
        nextAction: "continue",
      };
    case "minerva":
      if (action === "generate_review") {
        return {
          cards: [
            { question: "What is the core concept discussed in this lesson?", answer: "The foundational principle that ties together the key ideas presented.", hint: "Think about the first thing introduced." },
            { question: "How would you apply this concept in practice?", answer: "By identifying the pattern in real-world scenarios and implementing the appropriate solution.", hint: "Consider the examples shown during the lesson." },
            { question: "What are the key benefits of this approach?", answer: "Improved efficiency, maintainability, and clarity in implementation.", hint: "Think about why we use this instead of alternatives." },
          ],
        };
      }
      return action === "quiz"
        ? {
            topic: "Fundamentals Review",
            questions: [
              { id: "q1", type: "mcq", question: "Which of the following best describes a variable?", options: ["A container for data", "A type of loop", "A function name", "A file format"], correctAnswer: "A container for data", explanation: "A variable is like a labeled box where you store information your program needs.", hint: "Think about what holds or stores something.", difficulty: 1 },
              { id: "q2", type: "fill_blank", question: "To print text in Python, you use the ___ function.", correctAnswer: "print", explanation: "The print() function outputs text to the console.", hint: "It's the most common way to display output.", difficulty: 1 },
              { id: "q3", type: "mcq", question: "What symbol is used for comments in Python?", options: ["//", "#", "/*", "--"], correctAnswer: "#", explanation: "In Python, the # symbol marks the start of a comment.", hint: "It's a single character, not a pair.", difficulty: 1 },
            ],
            passingScore: 60,
          }
        : { score: 80, passed: true, feedback: "Great job! You're showing solid understanding.", strengths: ["Core concepts"], improvements: ["Practice more examples"], xpEarned: 100 };
    case "leonardo":
      return generateSmartDiagram(lastPromptConcept || "General Concept");
    case "hermes":
      if (action === "synthesize_article") {
        const concept = lastPromptConcept || "Topic";
        const slug = concept.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
        return {
          title: concept,
          slug,
          summary: `A comprehensive encyclopedia entry about ${concept}, synthesized from community discussions on Reddit, Hacker News, and Stack Overflow.`,
          sections: [
            {
              heading: "Overview",
              content: `${concept} is a foundational concept in modern software development. [1] Understanding it thoroughly enables better architectural decisions and more robust implementations.\n\n\`\`\`bash\n# Example usage\necho "Learning ${concept}"\n\`\`\``,
              citations: [1, 2],
            },
            {
              heading: "Key Concepts",
              content: `The core principles of ${concept} can be summarized as follows:\n\n- **Principle 1**: The primary mechanism that drives the system\n- **Principle 2**: How components interact with each other\n- **Principle 3**: Common patterns for real-world usage [3]`,
              citations: [2, 3],
            },
            {
              heading: "Practical Usage",
              content: `In practice, ${concept} is applied through well-established workflows. [1] Start with the fundamentals and build incrementally.\n\n\`\`\`bash\n# Step-by-step example\necho "Applying ${concept}"\n\`\`\``,
              citations: [1],
            },
          ],
          relatedTopics: ["fundamentals", "best-practices", "tooling"],
          confidence: 72,
          domain: null,
          tags: [slug, "fundamentals", "concepts"],
        };
      }
      return {
        title: `Research: ${lastPromptConcept || "Topic"}`,
        summary: "A comprehensive overview synthesized from multiple sources including Reddit discussions, Hacker News threads, and Stack Overflow answers.",
        sections: [
          {
            heading: "Overview",
            content: `${lastPromptConcept || "This topic"} is widely discussed across developer communities. Key themes include practical applications, common pitfalls, and best practices.`,
            sources: ["https://reddit.com/r/programming", "https://news.ycombinator.com"],
          },
          {
            heading: "Community Insights",
            content: "Developers on Reddit and HN frequently recommend starting with the official documentation, then building small projects. Common advice includes: focus on fundamentals, read source code, and contribute to open source.",
            sources: ["https://stackoverflow.com"],
          },
          {
            heading: "Best Practices",
            content: "1. Start with the basics and build incrementally\n2. Write tests early\n3. Read other people's code\n4. Practice with real projects, not just tutorials",
            sources: ["https://dev.to"],
          },
        ],
        keyTakeaways: [
          "Focus on fundamentals before advanced topics",
          "Build real projects to solidify understanding",
          "Read community discussions for practical insights",
          "Contributing to open source accelerates learning",
          "Document your learning journey with notes",
        ],
        relatedTopics: ["documentation", "open-source", "tutorials", "best-practices"],
        confidence: 75,
      };
    default:
      return { mock: true, agent, action };
  }
}
