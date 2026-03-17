import { NextResponse } from "next/server";
import { markAsRead, markAllAsRead } from "@/services/db/queries/notifications";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as { id?: number };

    if (body.id !== undefined) {
      markAsRead(body.id);
    } else {
      markAllAsRead();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
