export type AgentName = "atlas" | "socrates" | "minerva" | "leonardo" | "hermes";

export interface AgentInput {
  action: string;
  payload: Record<string, unknown>;
}

export interface StudentContext {
  level: number;
  totalXp: number;
  completedSkills: string[];
  recentScores: number[];
  currentStreak: number;
  currentPathId?: string;
  currentLessonId?: string;
}

export interface AgentOutput {
  agent: AgentName;
  action: string;
  data: unknown;
  activityMessage: string;
}

export type InvokeFunction = (input: AgentInput) => Promise<AgentOutput>;
