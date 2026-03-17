import { getActivePaths, getPathWithLessons } from "@/services/db/queries/paths";
import { getNotesByPath } from "@/services/db/queries/notes";
import { getProgress } from "@/services/db/queries/progress";
import { getSpeciesForDomain, type PlantSpecies } from "./species";
import {
  calculatePlantState,
  calculateSkyBrightness,
  type PlantState,
  type SkyState,
} from "./growth-rules";

export interface GardenPlantState {
  pathId: string;
  pathTitle: string;
  domain: string;
  species: PlantSpecies;
  plant: PlantState;
  position: { x: number; y: number };
}

export interface GardenState {
  plants: GardenPlantState[];
  sky: SkyState;
  totalGrowth: number;
  plantCount: number;
}

export function calculateGardenState(): GardenState {
  const paths = getActivePaths();
  const progressData = getProgress();
  const today = new Date().toISOString().split("T")[0];

  const plants: GardenPlantState[] = [];

  for (let i = 0; i < paths.length; i++) {
    const path = paths[i];
    const pathData = getPathWithLessons(path.id);
    if (!pathData) continue;

    const lessons = pathData.lessons;
    const completedLessons = lessons.filter(
      (l) => l.status === "completed"
    ).length;
    const totalLabs = lessons.filter((l) => l.labTemplateId != null).length;
    const completedLabs = lessons.filter(
      (l) => l.labTemplateId != null && l.status === "completed"
    ).length;
    const notes = getNotesByPath(path.id);

    const scoredLessons = lessons.filter((l) => l.masteryScore != null);
    const avgScore =
      scoredLessons.length > 0
        ? scoredLessons.reduce((sum, l) => sum + (l.masteryScore ?? 0), 0) /
          scoredLessons.length
        : 50;

    const plantState = calculatePlantState(
      {
        lessonsCompleted: completedLessons,
        totalLessons: lessons.length,
        labsCompleted: completedLabs,
        totalLabs,
        notesWritten: notes.length,
      },
      {
        averageQuizScore: avgScore,
        lastActivityDate: progressData.lastActiveDate,
        today,
      }
    );

    const col = i % 4;
    const row = Math.floor(i / 4);

    plants.push({
      pathId: path.id,
      pathTitle: path.title,
      domain: path.domain,
      species: getSpeciesForDomain(path.domain),
      plant: plantState,
      position: { x: col * 120 + 60, y: row * 100 + 80 },
    });
  }

  const sky = calculateSkyBrightness(progressData.currentStreak);
  const totalGrowth =
    plants.length > 0
      ? Math.round(
          plants.reduce((sum, p) => sum + p.plant.growthStage, 0) /
            plants.length
        )
      : 0;

  return { plants, sky, totalGrowth, plantCount: plants.length };
}

export function calculateSinglePlantState(
  pathId: string
): GardenPlantState | null {
  const pathData = getPathWithLessons(pathId);
  if (!pathData) return null;

  const progressData = getProgress();
  const today = new Date().toISOString().split("T")[0];
  const lessons = pathData.lessons;
  const notes = getNotesByPath(pathId);

  const completedLessons = lessons.filter(
    (l) => l.status === "completed"
  ).length;
  const totalLabs = lessons.filter((l) => l.labTemplateId != null).length;
  const completedLabs = lessons.filter(
    (l) => l.labTemplateId != null && l.status === "completed"
  ).length;

  const scoredLessons = lessons.filter((l) => l.masteryScore != null);
  const avgScore =
    scoredLessons.length > 0
      ? scoredLessons.reduce((sum, l) => sum + (l.masteryScore ?? 0), 0) /
        scoredLessons.length
      : 50;

  const plantState = calculatePlantState(
    {
      lessonsCompleted: completedLessons,
      totalLessons: lessons.length,
      labsCompleted: completedLabs,
      totalLabs,
      notesWritten: notes.length,
    },
    {
      averageQuizScore: avgScore,
      lastActivityDate: progressData.lastActiveDate,
      today,
    }
  );

  return {
    pathId,
    pathTitle: pathData.path.title,
    domain: pathData.path.domain,
    species: getSpeciesForDomain(pathData.path.domain),
    plant: plantState,
    position: { x: 60, y: 80 },
  };
}
