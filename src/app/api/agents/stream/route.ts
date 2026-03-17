import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod/v4";
import { buildStudentContext } from "@/agents/context";
import { buildSystemPrompt } from "@/agents/socrates/prompt";
import { getPathWithLessons } from "@/services/db/queries/paths";
import { getTutorMessages, saveTutorMessage, logAgentActivity } from "@/services/db/queries/activity";

const StreamRequestSchema = z.object({
  action: z.string().min(1),
  payload: z.record(z.string(), z.unknown()).default({}),
});

const MOCK_MESSAGE =
  "Welcome! Let's explore this topic together. Think of it like building with LEGO blocks — each concept snaps onto the last one.\n\nBefore we dive in, let me ask: have you ever written any code before, even a simple \"Hello, World\"?";

function encodeSSE(obj: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(obj)}\n\n`);
}

async function streamMockResponse(
  controller: ReadableStreamDefaultController,
): Promise<void> {
  const words = MOCK_MESSAGE.split(" ");
  for (const word of words) {
    controller.enqueue(encodeSSE({ type: "delta", content: word + " " }));
    await new Promise((r) => setTimeout(r, 30));
  }
  controller.enqueue(
    encodeSSE({ type: "done", strategy: "analogy_first", nextAction: "continue" }),
  );
}

async function streamLiveResponse(
  controller: ReadableStreamDefaultController,
  system: string,
  prompt: string,
): Promise<void> {
  const client = new Anthropic();
  const stream = client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: prompt }],
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      controller.enqueue(encodeSSE({ type: "delta", content: event.delta.text }));
    }
  }

  controller.enqueue(
    encodeSSE({ type: "done", strategy: "analogy_first", nextAction: "continue" }),
  );
}

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null);
  const parsed = StreamRequestSchema.safeParse(body);

  if (!parsed.success) {
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { action, payload } = parsed.data;
  const pathId = payload.pathId as string | undefined;
  const lessonId = payload.lessonId as string | undefined;
  const userMessage = (payload.message as string) ?? "Start teaching this lesson.";

  let lessonTitle = "General Topic";
  let lessonObjectives: string[] = ["Learn the fundamentals"];

  if (pathId && lessonId) {
    const pathData = getPathWithLessons(pathId);
    if (pathData) {
      const lesson = pathData.lessons.find((l) => l.id === lessonId);
      if (lesson) {
        lessonTitle = lesson.title;
        lessonObjectives = (lesson.objectives as string[]) ?? lessonObjectives;
      }
    }
  }

  if (lessonId) {
    saveTutorMessage(lessonId, "user", userMessage);
  }

  const history = lessonId ? getTutorMessages(lessonId) : [];
  const historyContext =
    history.length > 0
      ? `\n\nConversation so far:\n${history.slice(-10).map((m) => `${m.role}: ${m.content}`).join("\n")}`
      : "";

  const context = buildStudentContext(pathId, lessonId);
  const system = buildSystemPrompt(context, lessonTitle, lessonObjectives);
  const prompt = `${userMessage}${historyContext}`;

  logAgentActivity("socrates", action, JSON.stringify({ stream: true, lessonId }));

  const hasApiKey = Boolean(process.env.ANTHROPIC_API_KEY);

  const readable = new ReadableStream({
    async start(controller) {
      try {
        if (hasApiKey) {
          await streamLiveResponse(controller, system, prompt);
        } else {
          await streamMockResponse(controller);
        }
      } catch {
        controller.enqueue(
          encodeSSE({ type: "error", message: "Stream interrupted" }),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
