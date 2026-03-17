import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { join, resolve } from "path";
import { LabTemplateSchema, type LabTemplate } from "@/lab-templates/_schema";

const TEMPLATES_DIR = resolve(process.cwd(), "src/lab-templates");

export function getLabTemplate(templateId: string): LabTemplate | null {
  const templates = listLabTemplates();
  return templates.find((t) => t.id === templateId) ?? null;
}

export function listLabTemplates(domain?: string): LabTemplate[] {
  const templates: LabTemplate[] = [];

  if (!existsSync(TEMPLATES_DIR)) return templates;

  for (const domainDir of readdirSync(TEMPLATES_DIR)) {
    const domainPath = join(TEMPLATES_DIR, domainDir);
    if (!statSync(domainPath).isDirectory() || domainDir.startsWith("_")) continue;
    if (domain && domainDir !== domain) continue;

    for (const labDir of readdirSync(domainPath)) {
      const labPath = join(domainPath, labDir);
      const templatePath = join(labPath, "template.json");
      if (!existsSync(templatePath)) continue;

      try {
        const raw = JSON.parse(readFileSync(templatePath, "utf-8"));
        const parsed = LabTemplateSchema.safeParse(raw);
        if (parsed.success) {
          templates.push(parsed.data);
        }
      } catch {
        // Skip invalid templates
      }
    }
  }

  return templates;
}

export function getTemplatePath(templateId: string): string | null {
  if (!existsSync(TEMPLATES_DIR)) return null;

  for (const domainDir of readdirSync(TEMPLATES_DIR)) {
    const domainPath = join(TEMPLATES_DIR, domainDir);
    if (!statSync(domainPath).isDirectory() || domainDir.startsWith("_")) continue;

    for (const labDir of readdirSync(domainPath)) {
      const labPath = join(domainPath, labDir);
      const templatePath = join(labPath, "template.json");
      if (!existsSync(templatePath)) continue;

      try {
        const raw = JSON.parse(readFileSync(templatePath, "utf-8"));
        if (raw.id === templateId) return labPath;
      } catch {
        // Skip
      }
    }
  }

  return null;
}

export function getTemplateReadme(templateId: string): string | null {
  const path = getTemplatePath(templateId);
  if (!path) return null;

  const readmePath = join(path, "seed", "README.md");
  if (!existsSync(readmePath)) return null;

  return readFileSync(readmePath, "utf-8");
}
