import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { getContainerResources } from "@/services/sandbox/container";
import { detectRuntime } from "@/services/sandbox/orbstack";

const ResourcesSchema = z.object({
  containerId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ResourcesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const resources = getContainerResources(parsed.data.containerId);
    const runtime = detectRuntime();

    return NextResponse.json({ ...resources, runtime });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
