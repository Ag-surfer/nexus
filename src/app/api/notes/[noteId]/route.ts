import { NextResponse } from "next/server";
import { getNoteById, updateNote, deleteNote } from "@/services/db/queries/notes";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ noteId: string }> },
) {
  const { noteId } = await params;

  try {
    const existing = getNoteById(noteId);
    if (!existing) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const body = await request.json();
    const { title, content, domain, tags, confidence } = body as {
      title?: string;
      content?: string;
      domain?: string;
      tags?: string[];
      confidence?: number;
    };

    const updates: Record<string, unknown> = {};
    if (title !== undefined) updates.title = title.trim();
    if (content !== undefined) updates.content = content;
    if (domain !== undefined) updates.domain = domain;
    if (tags !== undefined) updates.tags = tags;
    if (confidence !== undefined) updates.confidence = confidence;

    const note = updateNote(noteId, updates);
    return NextResponse.json({ note });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ noteId: string }> },
) {
  const { noteId } = await params;

  try {
    const deleted = deleteNote(noteId);
    if (!deleted) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
