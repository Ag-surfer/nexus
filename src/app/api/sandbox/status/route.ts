import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { getContainerStatus } from "@/services/sandbox/container";

const StatusSchema = z.object({
  containerId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = StatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const info = getContainerStatus(parsed.data.containerId);

    return NextResponse.json({
      containerId: info.id,
      status: info.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
