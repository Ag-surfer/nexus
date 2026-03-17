import { NextResponse } from "next/server";
import { getDailyActivityRange } from "@/services/db/queries/progress";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = parseInt(searchParams.get("days") ?? "30", 10);

  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);

  const startDate = start.toISOString().slice(0, 10);
  const endDate = end.toISOString().slice(0, 10);

  const activities = getDailyActivityRange(startDate, endDate);

  return NextResponse.json(activities);
}
