import { NextResponse } from "next/server";
import { db } from "@/services/db";
import { progress } from "@/services/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    // Verify DB connectivity
    const row = db.select().from(progress).where(eq(progress.id, "default")).get();

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      db: row ? "connected" : "empty",
      version: "1.0.0",
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown",
      },
      { status: 503 },
    );
  }
}
