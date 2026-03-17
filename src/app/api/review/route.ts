import { NextResponse } from "next/server";
import { getDueReviews, getReviewStats } from "@/services/db/queries/reviews";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const limit = (body.limit as number) ?? 20;

    const items = getDueReviews(limit);
    const stats = getReviewStats();

    return NextResponse.json({ items, stats });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
