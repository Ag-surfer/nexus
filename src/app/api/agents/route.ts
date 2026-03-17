import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { invokeAgent } from "@/agents/router";
import { logAgentActivity } from "@/services/db/queries/activity";

const AgentRequestSchema = z.object({
  action: z.string().min(1),
  payload: z.record(z.string(), z.unknown()).default({}),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AgentRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { action, payload } = parsed.data;

    logAgentActivity("api", action, JSON.stringify({ payload }));

    const output = await invokeAgent({ action, payload });

    return NextResponse.json({
      agent: output.agent,
      action: output.action,
      data: output.data,
      message: output.activityMessage,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logAgentActivity("api", "error", JSON.stringify({ error: message }));
    return NextResponse.json(
      { error: "Internal server error", details: message },
      { status: 500 },
    );
  }
}
