export interface GrowthInput {
  lessonsCompleted: number;
  totalLessons: number;
  labsCompleted: number;
  totalLabs: number;
  notesWritten: number;
}

export interface VibrancyInput {
  averageQuizScore: number;
  lastActivityDate: string | null;
  today: string;
}

export interface PlantState {
  growthStage: number;
  leafCount: number;
  leafDensity: "bare" | "sparse" | "small" | "lush" | "canopy";
  flowerCount: number;
  vibrancy: number;
  stageLabel: string;
}

export interface SkyState {
  brightness: number;
  label: "overcast" | "cloudy" | "clearing" | "golden" | "bright";
}

export function calculateGrowthStage(input: GrowthInput): number {
  const lessonRatio =
    input.totalLessons > 0 ? input.lessonsCompleted / input.totalLessons : 0;
  const labRatio =
    input.totalLabs > 0 ? input.labsCompleted / input.totalLabs : 0;
  const noteRatio = Math.min(input.notesWritten / 20, 1);

  return Math.round(
    (lessonRatio * 0.4 + labRatio * 0.35 + noteRatio * 0.25) * 100
  );
}

export function calculateLeafDensity(
  notesWritten: number
): PlantState["leafDensity"] {
  if (notesWritten === 0) return "bare";
  if (notesWritten < 5) return "sparse";
  if (notesWritten < 15) return "small";
  if (notesWritten < 25) return "lush";
  return "canopy";
}

export function calculateVibrancy(input: VibrancyInput): number {
  const quizFactor = input.averageQuizScore;

  let recencyFactor = 1.0;
  if (input.lastActivityDate) {
    const daysSinceActive = Math.floor(
      (new Date(input.today).getTime() -
        new Date(input.lastActivityDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (daysSinceActive >= 14) {
      recencyFactor = Math.max(0.2, 1 - (daysSinceActive - 14) * 0.05);
    }
  }

  return Math.round(quizFactor * recencyFactor);
}

export function calculateSkyBrightness(streakDays: number): SkyState {
  if (streakDays === 0) return { brightness: 10, label: "overcast" };
  if (streakDays < 3) return { brightness: 25, label: "cloudy" };
  if (streakDays < 7) return { brightness: 50, label: "clearing" };
  if (streakDays < 14) return { brightness: 75, label: "golden" };
  return { brightness: Math.min(100, 75 + streakDays), label: "bright" };
}

function getStageLabel(growthStage: number): string {
  if (growthStage < 20) return "Seed";
  if (growthStage < 40) return "Sprout";
  if (growthStage < 60) return "Young Plant";
  if (growthStage < 80) return "Mature";
  return "Full Bloom";
}

export function calculatePlantState(
  growth: GrowthInput,
  vibrancy: VibrancyInput
): PlantState {
  const growthStage = calculateGrowthStage(growth);
  const leafDensity = calculateLeafDensity(growth.notesWritten);
  const vibrancyValue = calculateVibrancy(vibrancy);

  return {
    growthStage,
    leafCount: growth.notesWritten,
    leafDensity,
    flowerCount: growth.labsCompleted,
    vibrancy: vibrancyValue,
    stageLabel: getStageLabel(growthStage),
  };
}
