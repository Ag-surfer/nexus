import { NextResponse } from "next/server";

async function detectRuntime(): Promise<string> {
  // OrbStack sets ORBSTACK_HOSTNAME; Docker sets DOCKER_HOST or /.dockerenv exists
  if (process.env.ORBSTACK_HOSTNAME) return "OrbStack";
  if (process.env.DOCKER_HOST) return "Docker";
  try {
    const fs = await import("fs");
    if (fs.existsSync("/.dockerenv")) return "Docker";
  } catch {
    // not in Docker
  }
  return "Mock";
}

export async function GET() {
  const runtime = await detectRuntime();
  const hasApiKey = Boolean(process.env.ANTHROPIC_API_KEY);

  return NextResponse.json({
    runtime,
    hasApiKey,
    version: "1.0.0",
    agents: [
      { name: "ATLAS", role: "Curriculum Architect", status: hasApiKey ? "live" : "mock" },
      { name: "SOCRATES", role: "AI Tutor", status: hasApiKey ? "live" : "mock" },
      { name: "MINERVA", role: "Assessment Engine", status: hasApiKey ? "live" : "mock" },
      { name: "LEONARDO", role: "Research & Viz", status: hasApiKey ? "live" : "mock" },
    ],
  });
}
