# Agents Module
Read .claude/agents/agent-engineer.md for the FULL quality standards.

## Quick Reference
- 4 agents: ATLAS (CoT+ToT), SOCRATES (ReAct), MINERVA (Structured), LEONARDO (Research+Viz)
- Each agent: index.ts + prompt.ts + tools.ts + schema.ts
- Use Agent SDK — NEVER raw API calls
- ALL outputs validated with Zod schemas
- ALL activity logged to agent_activity table
- Beginner-calibrated: no jargon, analogies first, celebrate wins
- Agent router in router.ts is a simple switch (~30 lines)
- Agents NEVER query DB directly — call service functions
