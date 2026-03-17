import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { invokeAgent } from "@/agents/router";
import { logAgentActivity } from "@/services/db/queries/activity";

const DeepSearchRequestSchema = z.object({
  topic: z.string().min(1),
  sources: z.array(z.string()).optional(),
  autoSave: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DeepSearchRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { topic, sources, autoSave } = parsed.data;

    logAgentActivity("hermes", "deep_search", JSON.stringify({ topic, sources }));

    const output = await invokeAgent({
      action: "deep_search",
      payload: { topic, sources, autoSave },
    });

    const data = output.data as Record<string, unknown>;

    return NextResponse.json({
      research: data,
      noteId: data.noteId ?? null,
      sources: (data.searchMeta as Record<string, unknown> | undefined) ?? null,
      message: output.activityMessage,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logAgentActivity("hermes", "deep_search_error", JSON.stringify({ error: message }));
    return NextResponse.json(
      { error: "Deep search failed", details: message },
      { status: 500 },
    );
  }
}
