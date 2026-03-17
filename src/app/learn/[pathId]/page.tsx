import { BookOpen } from "lucide-react";
import { getPathWithLessons } from "@/services/db/queries/paths";
import { getCurrentLesson } from "@/services/db/queries/lessons";
import { getTutorMessages } from "@/services/db/queries/activity";
import { LearnLayout } from "@/components/learning/learn-layout";
import Link from "next/link";

export default async function LearnPathPage({
  params,
}: {
  params: Promise<{ pathId: string }>;
}) {
  const { pathId } = await params;
  const pathData = getPathWithLessons(pathId);

  if (!pathData) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <BookOpen className="h-12 w-12 text-garden-rose/40" />
          <h2 className="font-serif text-2xl font-bold text-garden-text">
            Path not found
          </h2>
          <p className="text-sm text-garden-text-muted max-w-sm">
            This learning path doesn&apos;t exist or may have been removed.
          </p>
          <Link
            href="/learn"
            className="text-sm text-garden-gold hover:text-garden-gold-dim transition-colors"
          >
            Back to paths
          </Link>
        </div>
      </div>
    );
  }

  const currentLesson = getCurrentLesson(pathId);
  const currentLessonId = currentLesson?.id ?? pathData.lessons[0]?.id;
  const messages = currentLessonId ? getTutorMessages(currentLessonId) : [];

  const lessonsData = pathData.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    type: l.type,
    order: l.order,
    status: l.status,
    objectives: (l.objectives as string[]) ?? [],
    xpReward: l.xpReward,
    masteryScore: l.masteryScore,
    contentJson: l.contentJson,
  }));

  const chatMessages = messages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  return (
    <LearnLayout
      pathId={pathId}
      pathTitle={pathData.path.title}
      domain={pathData.path.domain}
      lessons={lessonsData}
      currentLessonId={currentLessonId}
      initialMessages={chatMessages}
    />
  );
}
