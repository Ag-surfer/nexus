import { execInContainer } from "./container";
import type { LabTemplate, LabObjective } from "@/lab-templates/_schema";

export interface ObjectiveResult {
  id: string;
  description: string;
  passed: boolean;
  xp: number;
}

export interface ValidationResult {
  objectives: ObjectiveResult[];
  passed: number;
  total: number;
  score: number;
  totalXpEarned: number;
}

export function validateLab(containerId: string, template: LabTemplate): ValidationResult {
  const { stdout } = execInContainer(containerId, "bash /home/learner/validate.sh 2>&1 || true");

  return parseValidationOutput(stdout, template.objectives);
}

export function parseValidationOutput(output: string, objectives: LabObjective[]): ValidationResult {
  const lines = output.split("\n").filter(Boolean);
  const results = new Map<string, boolean>();

  for (const line of lines) {
    const passMatch = line.match(/^PASS:(\S+):/);
    const failMatch = line.match(/^FAIL:(\S+):/);
    if (passMatch) results.set(passMatch[1], true);
    if (failMatch) results.set(failMatch[1], false);
  }

  const objectiveResults: ObjectiveResult[] = objectives.map((obj) => {
    const passed = results.get(obj.id) ?? false;
    return {
      id: obj.id,
      description: obj.description,
      passed,
      xp: passed ? obj.xp : 0,
    };
  });

  const passed = objectiveResults.filter((o) => o.passed).length;
  const total = objectiveResults.length;
  const score = total > 0 ? Math.round((passed / total) * 100) : 0;
  const totalXpEarned = objectiveResults.reduce((sum, o) => sum + o.xp, 0);

  return { objectives: objectiveResults, passed, total, score, totalXpEarned };
}
