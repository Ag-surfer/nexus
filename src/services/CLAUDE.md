# Services Module
Read .claude/agents/service-builder.md for the FULL quality standards.

## Quick Reference
- Services are DETERMINISTIC — ZERO AI/Claude calls
- Every function: explicit return type, typed errors, <150 lines
- OrbStack calls: 30s timeout, try/catch, error recovery
- DB: Drizzle ORM only, no raw SQL, queries in src/services/db/queries/
- Gamification: pure math (XP formulas, level thresholds, achievement triggers)
- Notes: filesystem sync to Obsidian vault (.md files with YAML frontmatter)
- Garden: growth-rules.ts maps data → plant visuals (deterministic)
- Knowledge: targeted crawling (GitHub API + web_fetch), 7-day cache
