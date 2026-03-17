import { notFound } from "next/navigation";
import { Clock, Target, Sparkles, FlaskConical, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getLabTemplate, getTemplateReadme } from "@/services/sandbox/templates";
import { parseMarkdown } from "@/lib/markdown";
import { LabPanel } from "@/components/lab/lab-panel";
import { cn } from "@/lib/utils";

const domainConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  cs: { label: "CS", color: "text-garden-gold", bg: "bg-garden-gold-soft", border: "border-garden-gold/20" },
  infrastructure: { label: "Infra", color: "text-garden-cyan", bg: "bg-garden-cyan/10", border: "border-garden-cyan/20" },
  security: { label: "Security", color: "text-garden-rose", bg: "bg-garden-rose/10", border: "border-garden-rose/20" },
  "ai-ml": { label: "AI/ML", color: "text-garden-violet", bg: "bg-garden-violet/10", border: "border-garden-violet/20" },
};

const difficultyLabel = ["", "Beginner", "Easy", "Intermediate", "Advanced", "Expert"];

interface Props {
  params: Promise<{ templateId: string }>;
}

export default async function LabTemplatePage({ params }: Props) {
  const { templateId } = await params;
  const template = getLabTemplate(templateId);

  if (!template) {
    notFound();
  }

  const readme = getTemplateReadme(templateId);
  const domain = domainConfig[template.domain] ?? domainConfig.cs;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/labs"
        className="inline-flex items-center gap-1.5 text-xs text-garden-text-muted hover:text-garden-text transition-colors"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to Labs
      </Link>

      {/* Header card */}
      <div className={cn(
        "relative overflow-hidden rounded-2xl p-6",
        "bg-garden-surface/75 backdrop-blur-md",
        "border",
        domain.border,
      )}>
        {/* Glow orb */}
        <div className={cn(
          "absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl pointer-events-none opacity-20",
          domain.bg,
        )} />

        <div className="relative z-10">
          {/* Domain + difficulty */}
          <div className="flex items-center gap-3 mb-4">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", domain.bg)}>
              <FlaskConical className={cn("h-5 w-5", domain.color)} />
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("font-mono text-xs uppercase tracking-widest", domain.color)}>
                {domain.label}
              </span>
              <span className="text-garden-text-dim">·</span>
              <span className="font-mono text-xs text-garden-text-muted">
                {difficultyLabel[template.difficulty]}
              </span>
            </div>
          </div>

          <h1 className="font-serif text-2xl font-bold text-garden-text mb-2">
            {template.name}
          </h1>
          <p className="text-sm text-garden-text-muted leading-relaxed mb-5">
            {template.description}
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-garden-text-faint" />
              <span className="font-mono text-sm text-garden-text-muted">
                {template.estimated_minutes}m estimated
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Target className="h-4 w-4 text-garden-text-faint" />
              <span className="font-mono text-sm text-garden-text-muted">
                {template.objectives.length} objectives
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-garden-gold" />
              <span className="font-mono text-sm font-semibold text-garden-gold">
                {template.total_xp} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left: README + objectives */}
        <div className="space-y-5">
          {/* README */}
          {readme && (
            <div className={cn(
              "rounded-2xl p-5",
              "bg-garden-surface/75 backdrop-blur-md",
              "border border-garden-border-subtle",
            )}>
              <h2 className="font-serif text-base font-semibold text-garden-text mb-4">
                Lab Instructions
              </h2>
              <div className="text-garden-text-muted space-y-1">
                {parseMarkdown(readme)}
              </div>
            </div>
          )}

          {/* Objectives */}
          <div className={cn(
            "rounded-2xl p-5",
            "bg-garden-surface/75 backdrop-blur-md",
            "border border-garden-border-subtle",
          )}>
            <h2 className="font-serif text-base font-semibold text-garden-text mb-4">
              Objectives
            </h2>
            <ul className="space-y-3">
              {template.objectives.map((obj, i) => (
                <li key={obj.id} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-garden-text-dim shrink-0 mt-0.5 w-5 text-right">
                    {i + 1}.
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-sm text-garden-text">{obj.description}</p>
                    {obj.hint && (
                      <p className="font-sans text-xs text-garden-text-muted mt-0.5 italic">
                        Hint: {obj.hint}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-garden-gold shrink-0">
                    +{obj.xp} XP
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Lab panel */}
        <div>
          <LabPanel
            lessonId={`standalone-${templateId}`}
            templateId={templateId}
            readme={readme}
            onComplete={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
