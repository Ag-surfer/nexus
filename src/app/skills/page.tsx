import type { Metadata } from "next";
import { getActivePaths } from "@/services/db/queries/paths";
import { getLessonsByPath } from "@/services/db/queries/lessons";
import { getProgress } from "@/services/db/queries/progress";
import { DOMAIN_COLORS } from "@/lib/constants";
import { SkillMap } from "@/components/skills/skill-map";
import type { SkillNode, DomainColumn, PathGroup } from "@/components/skills/types";

export const metadata: Metadata = {
  title: "Skill Map — NEXUS",
  description: "See how it all connects",
};

export default function SkillsPage() {
  const paths = getActivePaths();
  const progress = getProgress();

  // Group paths by domain and build DomainColumn[] structure
  const domainMap = new Map<string, PathGroup[]>();

  for (const path of paths) {
    const lessons = getLessonsByPath(path.id);

    // Build lesson nodes, connected sequentially
    const lessonNodes: SkillNode[] = lessons.map((lesson, idx) => ({
      id: lesson.id,
      label: lesson.title,
      domain: path.domain,
      type: "lesson",
      status: lesson.status as SkillNode["status"],
      mastery: lesson.masteryScore ?? 0,
      pathId: path.id,
      objectives: (lesson.objectives as string[] | null) ?? [],
      children: idx < lessons.length - 1 ? [lessons[idx + 1]!.id] : [],
    }));

    const group: PathGroup = {
      pathId: path.id,
      pathLabel: path.title,
      nodes: lessonNodes,
    };

    const existing = domainMap.get(path.domain) ?? [];
    domainMap.set(path.domain, [...existing, group]);
  }

  // Build ordered columns using DOMAIN_COLORS key order
  const domainOrder = ["cs", "infrastructure", "security", "ai-ml"] as const;
  const columns: DomainColumn[] = domainOrder
    .filter((d) => domainMap.has(d))
    .map((d) => {
      const meta = DOMAIN_COLORS[d];
      return {
        domain: d,
        label:
          d === "cs" ? "Computer Science"
          : d === "infrastructure" ? "Infrastructure"
          : d === "security" ? "Security"
          : "AI / ML",
        color: meta.color,
        emoji: meta.emoji,
        paths: domainMap.get(d) ?? [],
      };
    });

  // Standalone skill nodes from progress.skillsJson
  const rawSkills = (progress.skillsJson ?? []) as unknown[];
  const standaloneSkills: SkillNode[] = rawSkills
    .filter((s): s is string => typeof s === "string")
    .map((skill, i) => ({
      id: `skill-${i}`,
      label: skill,
      domain: "cs",
      type: "skill",
      status: "completed",
      mastery: 100,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-garden-text">Skill Map</h1>
        <p className="text-sm text-garden-text-muted mt-1">
          See how it all connects — your complete learning graph
        </p>
      </div>

      <SkillMap
        columns={columns}
        standaloneSkills={standaloneSkills}
      />
    </div>
  );
}
