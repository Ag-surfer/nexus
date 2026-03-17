import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { createNote, getAllNotes } from "@/services/db/queries/notes";

export async function GET() {
  try {
    const notes = getAllNotes();
    return NextResponse.json({ notes });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, type, domain, tags, lessonId, pathId } = body as {
      title: string;
      content?: string;
      type?: string;
      domain?: string;
      tags?: string[];
      lessonId?: string;
      pathId?: string;
    };

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const note = createNote({
      id: uuid(),
      title: title.trim(),
      content: content ?? "",
      type: type ?? "note",
      domain: domain ?? null,
      tags: tags ?? [],
      lessonId: lessonId ?? null,
      pathId: pathId ?? null,
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
