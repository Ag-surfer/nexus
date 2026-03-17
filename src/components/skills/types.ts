export type SkillStatus = "completed" | "in_progress" | "available" | "locked";
export type SkillNodeType = "path" | "lesson" | "skill";

export interface SkillNode {
  id: string;
  label: string;
  domain: string;
  type: SkillNodeType;
  status: SkillStatus;
  mastery: number; // 0–100
  pathId?: string;
  children?: string[]; // IDs of connected nodes
  objectives?: string[];
}

export interface DomainColumn {
  domain: string;
  label: string;
  color: string;
  emoji: string;
  paths: PathGroup[];
}

export interface PathGroup {
  pathId: string;
  pathLabel: string;
  nodes: SkillNode[]; // ordered lesson nodes for this path
}
