import type { AgentName, AgentInput, AgentOutput } from "./types";
import { invokeAtlas } from "./atlas";
import { invokeSocrates } from "./socrates";
import { invokeMinerva } from "./minerva";
import { invokeLeonardo } from "./leonardo";
import { invokeHermes } from "./hermes";

export function routeRequest(action: string): AgentName {
  switch (action) {
    case "generate_curriculum":
    case "adjust_curriculum":
      return "atlas";
    case "teach":
    case "chat":
    case "explain":
      return "socrates";
    case "quiz":
    case "validate_lab":
    case "assess":
    case "generate_review":
      return "minerva";
    case "visualize":
    case "generate_diagram":
    case "research_concept":
      return "leonardo";
    case "deep_search":
    case "research":
    case "synthesize_article":
      return "hermes";
    default:
      return "socrates";
  }
}

export async function invokeAgent(input: AgentInput): Promise<AgentOutput> {
  const agent = routeRequest(input.action);
  switch (agent) {
    case "atlas":
      return invokeAtlas(input);
    case "socrates":
      return invokeSocrates(input);
    case "minerva":
      return invokeMinerva(input);
    case "leonardo":
      return invokeLeonardo(input);
    case "hermes":
      return invokeHermes(input);
  }
}
