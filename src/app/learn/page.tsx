import type { Metadata } from "next";
import { Sprout } from "lucide-react";
import { db } from "@/services/db";
import { learningPaths, lessons } from "@/services/db/schema";
import { eq } from "drizzle-orm";
import { LearnPageClient } from "@/components/learning/learn-page-client";
import { StartPathDialog } from "@/components/learning/start-path-dialog";
import { DOMAIN_COLORS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Learning Paths — NEXUS",
  description: "Choose your next adventure",
};

export default function LearnPage() {
  // Fetch all paths (active + completed) with lesson counts
  const allPaths = db.select().from(learningPaths).all();

  const pathsWithProgress = allPaths.map((path) => {
    const pathLessons = db
      .select()
      .from(lessons)
      .where(eq(lessons.pathId, path.id))
      .all();
    const completed = pathLessons.filter((l) => l.status === "completed").length;

    return {
      id: path.id,
      title: path.title,
      domain: path.domain,
      difficulty: path.difficulty,
      estimatedHours: path.estimatedHours,
      lessonsCompleted: completed,
      totalLessons: pathLessons.length,
      status: path.status,
      startedAt: path.startedAt,
    };
  });

  // Aggregate stats
  const totalPaths = pathsWithProgress.length;
  const completedPaths = pathsWithProgress.filter((p) => p.status === "completed").length;
  const totalLessonsCompleted = pathsWithProgress.reduce((s, p) => s + p.lessonsCompleted, 0);
  const totalLessons = pathsWithProgress.reduce((s, p) => s + p.totalLessons, 0);

  // Domains with active paths
  const activeDomains = new Set(pathsWithProgress.map((p) => p.domain));
  const allDomains = Object.keys(DOMAIN_COLORS);
  const unexploredDomains = allDomains.filter((d) => !activeDomains.has(d));

  if (pathsWithProgress.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-garden-text">Learning Paths</h1>
            <p className="text-sm text-garden-text-muted mt-1">Your growing curriculum</p>
          </div>
          <StartPathDialog />
        </div>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <Sprout className="h-12 w-12 text-garden-gold/40" />
          <h2 className="font-serif text-xl font-bold text-garden-text">Plant your first seed</h2>
          <p className="text-sm text-garden-text-muted max-w-sm">
            Start a learning path and watch your knowledge grow. ATLAS will design
            a personalized curriculum just for you.
          </p>
          <StartPathDialog variant="cta" />
        </div>
      </div>
    );
  }

  return (
    <LearnPageClient
      paths={pathsWithProgress}
      stats={{ totalPaths, completedPaths, totalLessonsCompleted, totalLessons }}
      unexploredDomains={unexploredDomains}
    />
  );
}
