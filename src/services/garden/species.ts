export interface GrowthStageVisual {
  minGrowth: number;
  maxGrowth: number;
  label: string;
  stemHeightFactor: number;
  canopySize: "none" | "small" | "medium" | "large" | "full";
  hasFlowers: boolean;
}

export interface PlantSpecies {
  id: string;
  name: string;
  domain: string;
  color: string;
  emoji: string;
  stages: GrowthStageVisual[];
}

const GROWTH_STAGES: GrowthStageVisual[] = [
  { minGrowth: 0, maxGrowth: 19, label: "Seed", stemHeightFactor: 0.2, canopySize: "none", hasFlowers: false },
  { minGrowth: 20, maxGrowth: 39, label: "Sprout", stemHeightFactor: 0.4, canopySize: "small", hasFlowers: false },
  { minGrowth: 40, maxGrowth: 59, label: "Young Plant", stemHeightFactor: 0.6, canopySize: "medium", hasFlowers: false },
  { minGrowth: 60, maxGrowth: 79, label: "Mature", stemHeightFactor: 0.8, canopySize: "large", hasFlowers: true },
  { minGrowth: 80, maxGrowth: 100, label: "Full Bloom", stemHeightFactor: 1.0, canopySize: "full", hasFlowers: true },
];

export const PLANT_SPECIES: Record<string, PlantSpecies> = {
  cs: {
    id: "sunflower", name: "Sunflower", domain: "cs",
    color: "garden-gold", emoji: "\u{1F33B}", stages: GROWTH_STAGES,
  },
  infrastructure: {
    id: "evergreen", name: "Evergreen", domain: "infrastructure",
    color: "garden-cyan", emoji: "\u{1F332}", stages: GROWTH_STAGES,
  },
  security: {
    id: "rose", name: "Rose", domain: "security",
    color: "garden-rose", emoji: "\u{1F339}", stages: GROWTH_STAGES,
  },
  "ai-ml": {
    id: "cherry-blossom", name: "Cherry Blossom", domain: "ai-ml",
    color: "garden-violet", emoji: "\u{1F338}", stages: GROWTH_STAGES,
  },
};

const DEFAULT_SPECIES = PLANT_SPECIES.cs;

export function getSpeciesForDomain(domain: string): PlantSpecies {
  return PLANT_SPECIES[domain] ?? DEFAULT_SPECIES;
}

export function getStageForGrowth(species: PlantSpecies, growthStage: number): GrowthStageVisual {
  return (
    species.stages.find(
      (s) => growthStage >= s.minGrowth && growthStage <= s.maxGrowth
    ) ?? species.stages[0]
  );
}
