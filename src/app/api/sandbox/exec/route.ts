import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { execInContainer } from "@/services/sandbox/container";

const ExecSchema = z.object({
  containerId: z.string().min(1),
  command: z.string().min(1).max(1000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ExecSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { containerId, command } = parsed.data;
    const result = execInContainer(containerId, command);

    return NextResponse.json({
      stdout: result.stdout,
      exitCode: result.exitCode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
