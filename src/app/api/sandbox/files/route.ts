import { NextResponse } from "next/server";
import { z } from "zod/v4";
import { listFiles, readContainerFile } from "@/services/sandbox/container";

const FilesSchema = z.object({
  containerId: z.string().min(1),
  path: z.string().default("/home/learner"),
  action: z.enum(["list", "read"]).default("list"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = FilesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: z.prettifyError(parsed.error) },
        { status: 400 },
      );
    }

    const { containerId, path, action } = parsed.data;

    if (action === "read") {
      const content = readContainerFile(containerId, path);
      return NextResponse.json({ path, content });
    }

    const files = listFiles(containerId, path);
    return NextResponse.json({ path, files });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
