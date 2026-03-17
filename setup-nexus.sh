#!/bin/bash
# ═══════════════════════════════════════════════════════════════
# NEXUS — Professional Project Bootstrap
# Run ONCE: chmod +x setup-nexus.sh && ./setup-nexus.sh
# Creates ALL .claude/ files, module docs, and project structure
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

echo ""
echo "  🌿  N E X U S  —  Digital Garden"
echo "  ─────────────────────────────────"
echo "  Setting up your personal AI tutor..."
echo ""

# ─── Directory Structure ─────────────────────────────────────
echo "📁 Creating directory structure..."
mkdir -p .claude/agents .claude/skills .claude/commands .claude/hooks
mkdir -p build-logs data
mkdir -p src/agents/{atlas,socrates,minerva,leonardo}
mkdir -p src/services/{db/queries,sandbox,security,gamification}
mkdir -p src/services/{websocket,notes,garden,knowledge,excalidraw-mcp}
mkdir -p src/components/{ui,layout,dashboard,learning,lab,gamification,notes,diagrams}
mkdir -p src/lab-templates/{cs-fundamentals,infrastructure,security,ai-ml}
mkdir -p src/lib src/app/api/{agents,sandbox/{create,destroy,status,validate},ws}
mkdir -p src/app/{learn/'[pathId]'/lab,progress,achievements}
mkdir -p public/fonts

# ─── SKILLS (7 invokable workflows) ─────────────────────────
echo "🧠 Creating skills..."

cat > .claude/skills/new-component.md << 'SKILL'
---
name: new-component
description: Scaffold a new themed NEXUS component at Duolingo/Linear quality
---
Create a new NEXUS component: $ARGUMENTS

## Process
1. Determine module: dashboard | learning | lab | gamification | notes | diagrams | layout
2. Read CLAUDE.md for Digital Garden theme tokens
3. Read .claude/skills/design-system.md for component patterns
4. Read .claude/agents/component-builder.md for quality standards

## Component Skeleton
```tsx
"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface {Name}Props { className?: string; /* ... typed props */ }

export default function {Name}({ className, ...props }: {Name}Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn("/* garden tokens */", className)}
    >
      {/* Content */}
    </motion.div>
  );
}
```

## Checklist Before Done
- [ ] garden-* tokens only (no raw hex)
- [ ] Framer Motion entrance + hover animations
- [ ] Accepts className, uses cn()
- [ ] Under 150 lines
- [ ] Has skeleton loader variant if data-dependent
- [ ] Has empty state if renders a list
- [ ] Keyboard accessible
- [ ] serif headings, sans body, mono data
SKILL

cat > .claude/skills/new-agent-prompt.md << 'SKILL'
---
name: new-agent-prompt
description: Create or refine an agent system prompt to Duolingo-tier adaptive quality
---
Work on the agent prompt for: $ARGUMENTS

## Process
1. Read src/agents/CLAUDE.md and .claude/agents/agent-engineer.md for standards
2. Read the existing prompt.ts if it exists
3. Identify which agent: ATLAS | SOCRATES | MINERVA | LEONARDO

## Every Prompt Must Include
1. **Identity**: Name, personality, role — not "You are an AI assistant"
2. **Student context**: "The student is a BEGINNER. Never use jargon without defining it."
3. **Behavior rules**: Specific do/don't for this agent (see agent-engineer.md)
4. **Output format**: Exact structure Claude must follow
5. **Tool usage**: When and how to call each tool
6. **Strategy selection** (SOCRATES): The 6 teaching strategies + switching logic
7. **Error recovery**: What to do if a tool fails or output is malformed

## Quality Bar
The prompt should produce output that feels like:
- ATLAS: A curriculum designed by a university department head who cares about pedagogy
- SOCRATES: A brilliant friend explaining things at a coffee shop, not a lecturer
- MINERVA: A supportive coach who finds the specific mistake, not a grading machine
- LEONARDO: A visual thinker who picks the PERFECT diagram type for each concept

## Test After Writing
Run: /test-agent {agent-name} "{sample input}"
Verify output is beginner-appropriate, passes Zod schema, and feels human.
SKILL

cat > .claude/skills/new-lab-template.md << 'SKILL'
---
name: new-lab-template
description: Create a TryHackMe-quality sandbox lab template
---
Create a lab template for: $ARGUMENTS

## Process
1. Read .claude/agents/lab-author.md for quality standards
2. Read src/lab-templates/CLAUDE.md for conventions
3. Determine domain: cs-fundamentals | infrastructure | security | ai-ml
4. Create directory: src/lab-templates/{domain}/{lab-name}/

## Files to Create
1. **template.json** — Must validate against _schema.ts
2. **provision.sh** — Idempotent, `set -euo pipefail`, silent on success
3. **validate.sh** — PASS/FAIL per objective, helper function pattern, exit 0 always
4. **seed/README.md** — TryHackMe-quality: objectives, tools, hints, encouragement
5. **seed/*.starter** — Starter code with TODO markers (never solutions)

## Security Labs MUST Have
- network: "none" (fully isolated)
- README states: "This container has NO internet access"
- Final objective is ALWAYS defensive (patch, detect, or mitigate)
- Allowed tools explicitly listed (gdb, strace, etc.)

## Test Locally
```bash
orb create nexus-test -i ubuntu:22.04
orb exec nexus-test bash provision.sh
orb exec nexus-test bash validate.sh  # Should show all FAIL (nothing done yet)
orb rm -f nexus-test
```
SKILL

cat > .claude/skills/theme-audit.md << 'SKILL'
---
name: theme-audit
description: Audit entire codebase for Digital Garden theme compliance
---
Audit NEXUS for theme compliance:

## Checks
1. **Raw hex search**: `grep -rn '#[0-9a-fA-F]\{3,8\}' src/components/` — every hit is a violation
2. **Card pattern**: All cards use `bg-garden-surface border-garden-border-subtle rounded-2xl`
3. **Hover states**: All interactive elements have `hover:border-garden-gold/25` or equivalent
4. **Typography**: headings=font-serif, body=font-sans, code/data=font-mono
5. **Animations**: Every component has Framer Motion entrance (not CSS @keyframes)
6. **Glassmorphism**: Elevated panels use `backdrop-blur-md bg-opacity-75`
7. **Empty states**: No blank pages — botanical illustration + warm message + CTA
8. **Skeleton loaders**: Data-fetching components have matching skeletons
9. **Domain colors**: CS=gold, Infra=cyan, Security=rose, AI/ML=violet consistently
10. **Noise texture**: Root layout has the subtle noise overlay

## Output
Report as: file:line — violation — fix
Group by severity: P0 (blocks ship), P1 (degrades UX), P2 (polish)
SKILL

cat > .claude/skills/test-agent.md << 'SKILL'
---
name: test-agent
description: Test a NEXUS agent with sample input and validate output quality
---
Test the agent: $ARGUMENTS (format: agent-name "input text")

## Process
1. Import agent from src/agents/{name}/index.ts
2. Create mock StudentContext: { level: 5, totalXp: 1200, completedSkills: ["linux-basics"], recentScores: [0.7, 0.8], currentStreak: 3 }
3. Call agent.invoke() or agent.run() with the test input
4. Validate output against Zod schema

## Quality Checks
### ATLAS Output
- [ ] First lesson is type "concept" (gentle intro)
- [ ] Prerequisites listed
- [ ] Time estimates are generous (beginner-calibrated)
- [ ] Lab lessons have labTemplateId
- [ ] Checkpoint every 4-5 lessons
- [ ] 10-25 lessons total

### SOCRATES Output
- [ ] No jargon without immediate definition
- [ ] Uses a teaching strategy (analogy, code-along, visual, etc.)
- [ ] Ends with comprehension check or "try this"
- [ ] Code examples have comments on every line
- [ ] Tone is warm and encouraging, not lecturing

### MINERVA Output
- [ ] Beginner quiz: 60% MCQ, 30% fill-blank, 10% free response
- [ ] Wrong answers get specific explanations (not just "incorrect")
- [ ] Hints reference specific concepts/lines
- [ ] No shame language ("wrong", "incorrect", "failed")

### LEONARDO Output
- [ ] Chose appropriate visualization type for the concept
- [ ] Max 8-10 elements (not cluttered)
- [ ] All elements labeled
- [ ] Used real code/docs from Knowledge Crawler (not hallucinated)

## Output
PASS: all checks passed with details
FAIL: list specific failures with suggestions
SKILL

cat > .claude/skills/build-session.md << 'SKILL'
---
name: build-session
description: Load and execute today's build tasks from the BUILD_GUIDE
---
Start build session for: $ARGUMENTS (format: "day N" or "milestone M")

## Process
1. Read BUILD_GUIDE.md (or the build plan in CLAUDE.md)
2. Find the section for the specified day/milestone
3. List all files to be created or modified
4. Check which files already exist (skip completed work)
5. Determine dependencies (must file A exist before building file B?)
6. Enter Plan Mode → present the plan for this session
7. After approval, implement in order
8. After each file: run tsc --noEmit, check <150 lines
9. When session complete: /commit → /session-log

## Agent Teams Optimization
If today's tasks include 3+ independent files (e.g., multiple components):
→ Use Agent Teams to build them in parallel
→ Lead agent coordinates, spawns component-builder subagents
→ Reviewer subagent checks all output for consistency

## Session Log Format
Write to build-logs/YYYY-MM-DD-dayN-sessionM.md:
```markdown
# Session Log: Day N, Session M
Date: YYYY-MM-DD
Duration: ~Xm

## Built
- src/components/dashboard/stat-card.tsx (new, 89 lines)
- src/components/dashboard/xp-bar.tsx (new, 72 lines)

## Decisions
- Used spring physics on XP bar fill instead of linear easing
- Split streak-calendar into two sub-components to stay under 150 lines

## Issues
- None / or describe what went wrong and how it was fixed

## Next
- Day N+1: [what's coming next per BUILD_GUIDE]
```
SKILL

cat > .claude/skills/design-system.md << 'SKILL'
---
name: design-system
description: Complete Digital Garden design system reference — consult for any UI work
---
# NEXUS Design System — Digital Garden

## Color Tokens
```
Backgrounds:
  garden-bg:              #0B1410   (deep forest — page background)
  garden-bg-deep:         #070E0A   (sidebar, deepest surfaces)
  garden-surface:         #132218   (card backgrounds)
  garden-surface-hover:   #1A2E22   (interactive hover)
  garden-surface-elevated:#182A20   (dialogs, popovers, elevated panels)

Borders:
  garden-border:          #243A2C   (standard borders)
  garden-border-subtle:   #1C3025   (subtle separators, card borders)

Accents:
  garden-gold:            #D4A843   (PRIMARY — CTAs, XP, highlights, active states)
  garden-gold-soft:       rgba(212,168,67,0.12)  (gold tint backgrounds)
  garden-green:           #4ADE80   (success, active, running, growth)
  garden-green-dim:       #2D7A4A   (muted green for gradients)
  garden-cyan:            #22D3EE   (terminal, code, infrastructure domain)
  garden-amber:           #FBBF24   (streaks, warnings, reviews due)
  garden-rose:            #FB7185   (errors, security domain)
  garden-violet:          #A78BFA   (AI agent activity, AI/ML domain)

Text:
  garden-text:            #E8E4DC   (primary — warm white)
  garden-text-muted:      #8B9A8E   (secondary text)
  garden-text-dim:        #5C6E60   (tertiary, hints, timestamps)
```

## Domain Color Map
CS/Programming    → garden-gold   (🌻 Sunflower)
Infrastructure    → garden-cyan   (🌲 Evergreen)
Security          → garden-rose   (🌹 Rose)
AI/ML             → garden-violet (🌸 Cherry Blossom)

## Typography
```
Page titles:      font-serif text-xl font-bold tracking-tight
Section headers:  font-serif text-base font-semibold
Body text:        font-sans text-sm leading-relaxed
Data values:      font-mono text-sm font-semibold
Labels/captions:  font-sans text-xs text-garden-text-muted uppercase tracking-wider
Inline code:      font-mono text-xs bg-garden-bg-deep px-1.5 py-0.5 rounded
Terminal:         font-mono text-xs text-garden-cyan
```

## Spacing Scale
4px | 8px | 12px | 16px | 20px | 24px | 32px
(Use Tailwind: p-1 | p-2 | p-3 | p-4 | p-5 | p-6 | p-8)

## Border Radius
Cards/panels:     rounded-2xl (16px)
Inner elements:   rounded-xl (12px)
Buttons/badges:   rounded-lg (8px)
Pills/tags:       rounded-full

## Shadow (rare — prefer borders)
Cards on hover:   shadow-lg shadow-black/20
Dialogs:          shadow-2xl shadow-black/40

## Component Patterns

### Glass Card (primary pattern)
```
bg-garden-surface/75 backdrop-blur-md
border border-garden-border-subtle rounded-2xl
hover:border-garden-gold/25 transition-colors duration-200
p-5 relative overflow-hidden
```

### Gold Glow Orb (emphasis)
```
absolute -top-6 -right-6 w-24 h-24
rounded-full bg-garden-gold-soft blur-3xl pointer-events-none
```

### Active Nav Item
```
bg-garden-gold-soft text-garden-gold font-semibold
```

### Status Badges
Running:  bg-garden-green/10 text-garden-green + pulsing green dot
Stopped:  bg-garden-rose/10 text-garden-rose
Complete: bg-garden-gold/10 text-garden-gold

### XP Bar Gradient
```
background: linear-gradient(90deg, garden-green-dim, garden-gold)
box-shadow: 0 0 14px garden-gold-soft
```

## Animation Easing
Default: [0.25, 0.46, 0.45, 0.94] (custom ease-out)
Spring:  { type: "spring", stiffness: 300, damping: 20 }
Bounce:  { type: "spring", bounce: 0.5 }

## Noise Texture Overlay
Applied in root layout.tsx. Do NOT add to individual components.
```
position: fixed, inset: 0, z-0, pointer-events-none, opacity: 3%
backgroundImage: noise SVG
backgroundSize: 256px
```
SKILL

# ─── COMMANDS (4 slash commands) ────────────────────────────
echo "⚡ Creating commands..."

cat > .claude/commands/commit.md << 'CMD'
---
name: commit
description: Smart git commit with conventional format and scope
---
Create a git commit for the current changes:

1. Run `git diff --staged` (if nothing staged, run `git add -A` first)
2. Analyze what changed: new files, modified files, deleted files
3. Generate a conventional commit message:
   - feat(scope): for new features — feat(dashboard): add stat card component
   - fix(scope): for bug fixes — fix(agents): atlas output validation error
   - refactor(scope): for restructuring — refactor(services): split gamification into submodules
   - style(scope): for theme/UI only — style(components): apply gold hover to all cards
   - docs(scope): for documentation — docs(claude): update agent-engineer subagent
   - test(scope): for tests — test(agents): add atlas curriculum validation test
4. Commit with the generated message
5. Show: commit hash, files changed, insertions/deletions
CMD

cat > .claude/commands/status.md << 'CMD'
---
name: status
description: Show build progress — what's done, what's next
---
Check NEXUS build progress:

1. Read BUILD_GUIDE.md (or build plan in conversation memory)
2. Scan the project for existing files
3. Compare against expected deliverables per milestone
4. Report:
   - Current milestone: M1/M2/M3
   - Estimated day/session
   - Files completed vs. expected
   - What to build next
   - Any blockers (missing dependencies, failing types)
5. Format as a brief status card, not a wall of text
CMD

cat > .claude/commands/garden-check.md << 'CMD'
---
name: garden-check
description: Verify Growth Garden visualization is working correctly
---
Verify the Growth Garden system:

1. Check src/services/garden/ files exist: growth-rules.ts, species.ts, calculator.ts
2. Verify plant species match 4 domains (sunflower, evergreen, rose, cherry blossom)
3. Verify growth stage calculation: lessons × 0.4 + labs × 0.35 + notes × 0.25
4. Verify leaf count = notes written (capped at 30)
5. Verify vibrancy = quiz scores × recency
6. Check the Growth Garden dashboard component renders
7. Test with sample data if functions exist
CMD

cat > .claude/commands/session-log.md << 'CMD'
---
name: session-log
description: Write session summary to build-logs/
---
Write a session log to build-logs/:

1. Determine today's date and session number
2. Summarize what was built (files created/modified with line counts)
3. Note decisions made and reasoning
4. Note any issues and how they were resolved
5. State what comes next per BUILD_GUIDE
6. Write to: build-logs/YYYY-MM-DD-session-N.md
CMD

# ─── HOOKS (4 enforcement scripts) ──────────────────────────
echo "🪝 Creating hooks..."

cat > .claude/hooks/file-length-check.sh << 'HOOK'
#!/bin/bash
# Blocks files over 150 lines — HARD RULE for Claude Code context quality
FILE="$1"
if [ -f "$FILE" ] && [[ "$FILE" == *.ts || "$FILE" == *.tsx ]]; then
  LINES=$(wc -l < "$FILE" | tr -d ' ')
  if [ "$LINES" -gt 150 ]; then
    echo "❌ BLOCKED: $FILE is $LINES lines (max 150)."
    echo "   Split into smaller files. Claude Code works best with focused, small files."
    exit 1
  fi
fi
HOOK
chmod +x .claude/hooks/file-length-check.sh

cat > .claude/hooks/theme-token-check.sh << 'HOOK'
#!/bin/bash
# Enforces Digital Garden theme tokens — no raw hex in components
FILE="$1"
if [[ "$FILE" == *components*.tsx ]] || [[ "$FILE" == *components*.ts ]]; then
  VIOLATIONS=$(grep -nE "['\"#][0-9a-fA-F]{3,8}['\"]" "$FILE" 2>/dev/null | grep -v "// allow-hex" || true)
  if [ -n "$VIOLATIONS" ]; then
    echo "❌ BLOCKED: Raw hex colors found in $FILE"
    echo "   Use garden-* Tailwind tokens instead:"
    echo "$VIOLATIONS"
    echo ""
    echo "   Reference: .claude/skills/design-system.md"
    exit 1
  fi
fi
HOOK
chmod +x .claude/hooks/theme-token-check.sh

cat > .claude/hooks/type-check.sh << 'HOOK'
#!/bin/bash
# TypeScript type check after edits — catches errors early
if [ -f "tsconfig.json" ]; then
  ERRORS=$(npx tsc --noEmit 2>&1 | head -30)
  if [ $? -ne 0 ]; then
    echo "⚠️  TypeScript errors found:"
    echo "$ERRORS"
    # Don't block — just warn (some errors are expected during scaffolding)
  fi
fi
HOOK
chmod +x .claude/hooks/type-check.sh

cat > .claude/hooks/session-logger.sh << 'HOOK'
#!/bin/bash
# Reminder to log session — fires periodically
echo "📝 Reminder: Run /session-log before ending this session"
HOOK
chmod +x .claude/hooks/session-logger.sh

# ─── Module CLAUDE.md files ──────────────────────────────────
echo "📝 Creating module documentation..."

cat > src/agents/CLAUDE.md << 'EOF'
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
EOF

cat > src/services/CLAUDE.md << 'EOF'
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
EOF

cat > src/components/CLAUDE.md << 'EOF'
# Components Module
Read .claude/agents/component-builder.md for the FULL quality standards.
Read .claude/skills/design-system.md for the COMPLETE token reference.

## Quick Reference
- shadcn/ui primitives themed with garden-* tokens. NEVER raw hex.
- Framer Motion on EVERY component (entrance + hover + interaction)
- Single default export, className prop, cn() utility, <150 lines
- serif headings, sans body, mono data/code
- Glass cards: bg-garden-surface/75 backdrop-blur-md border-garden-border-subtle rounded-2xl
- Empty states: botanical icon + warm message + CTA button
- Skeleton loaders: bg-garden-surface-hover animate-pulse, organic shapes
- Domain colors: CS=gold, Infra=cyan, Security=rose, AI/ML=violet
EOF

cat > src/lab-templates/CLAUDE.md << 'EOF'
# Lab Templates Module
Read .claude/agents/lab-author.md for the FULL quality standards.

## Quick Reference
- Each lab: template.json + provision.sh + validate.sh + seed/README.md
- template.json validates against _schema.ts (Zod)
- provision.sh: idempotent, set -euo pipefail, DEBIAN_FRONTEND=noninteractive
- validate.sh: PASS:id:desc / FAIL:id:desc per objective, exit 0 always
- README.md: TryHackMe-quality with objectives, tools, hints, encouragement
- Security labs: network="none", final objective is ALWAYS defensive
- Starter code: TODO markers, never solutions
EOF

cat > src/app/CLAUDE.md << 'EOF'
# Pages Module

## Quick Reference
- Dashboard (/): Server Component, fetches all data from services
- Learning (/learn/[pathId]): Split view — lesson left, tutor chat right
- Lab (/learn/[pathId]/lab): Split view — terminal left, controls right
- ⌘K command palette: primary entry point for "What do you want to learn?"
- ALL pages have error.tsx + loading.tsx
- API routes: POST /api/agents (unified router), POST /api/sandbox/*, WebSocket /api/ws
- SOCRATES chat: streaming via text/event-stream
- Container status: polling every 10s
- Terminal: WebSocket to xterm.js
EOF

# ─── Placeholder source files ────────────────────────────────
echo "🔧 Creating source placeholders..."

cat > src/agents/types.ts << 'EOF'
export type AgentName = "atlas" | "socrates" | "minerva" | "leonardo";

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
EOF

cat > src/agents/router.ts << 'EOF'
import type { AgentName } from "./types";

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
      return "minerva";
    case "visualize":
    case "generate_diagram":
    case "research_concept":
      return "leonardo";
    default:
      return "socrates";
  }
}
EOF

cat > src/lib/utils.ts << 'EOF'
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
EOF

cat > src/lib/constants.ts << 'EOF'
export const XP_VALUES = {
  concept: 50,
  tutorial: 75,
  lab_completed: 200,
  lab_first_attempt_bonus: 50,
  quiz_perfect: 150,
  quiz_perfect_bonus: 30,
  quiz_pass: 100,
  checkpoint: 100,
  daily_streak_bonus: 25,
  review_completed: 50,
} as const;

export const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0, title: "Seedling" },
  { level: 5, xp: 2500, title: "Sprout" },
  { level: 10, xp: 10000, title: "Sapling" },
  { level: 20, xp: 40000, title: "Tree" },
  { level: 35, xp: 120000, title: "Ancient Oak" },
  { level: 50, xp: 300000, title: "Mycelium Network" },
] as const;

export const DOMAIN_COLORS = {
  cs: { color: "garden-gold", emoji: "🌻", plant: "Sunflower" },
  infrastructure: { color: "garden-cyan", emoji: "🌲", plant: "Evergreen" },
  security: { color: "garden-rose", emoji: "🌹", plant: "Rose" },
  "ai-ml": { color: "garden-violet", emoji: "🌸", plant: "Cherry Blossom" },
} as const;
EOF

# ─── Git & Config files ──────────────────────────────────────
cat > .gitignore << 'EOF'
node_modules/
.next/
data/*.db
data/*.db-journal
build-logs/
.env
.env.local
*.log
.DS_Store
EOF

cat > .env.example << 'EOF'
# Anthropic API Key (powers ATLAS, SOCRATES, MINERVA, LEONARDO)
ANTHROPIC_API_KEY=sk-ant-...

# GitHub Token (for LEONARDO Knowledge Crawler)
GITHUB_TOKEN=ghp_...

# Obsidian Vault Path (for note sync)
OBSIDIAN_VAULT_PATH=~/Documents/Obsidian/NEXUS-Learning

# Optional: Firecrawl (added in Milestone 2 for JS-heavy doc sites)
# FIRECRAWL_API_KEY=fc-...
EOF

# ─── Summary ─────────────────────────────────────────────────
echo ""
echo "  ✅  NEXUS project structure created!"
echo ""
AGENTS=$(find .claude/agents -name "*.md" | wc -l | tr -d ' ')
SKILLS=$(find .claude/skills -name "*.md" | wc -l | tr -d ' ')
COMMANDS=$(find .claude/commands -name "*.md" | wc -l | tr -d ' ')
HOOKS=$(find .claude/hooks -name "*.sh" | wc -l | tr -d ' ')
MODULES=$(find src -name "CLAUDE.md" | wc -l | tr -d ' ')
echo "  📊 Created:"
echo "     ${AGENTS} subagents  (.claude/agents/)"
echo "     ${SKILLS} skills     (.claude/skills/)"
echo "     ${COMMANDS} commands   (.claude/commands/)"
echo "     ${HOOKS} hooks      (.claude/hooks/)"
echo "     ${MODULES} module docs (src/*/CLAUDE.md)"
echo ""
echo "  🔜 Next steps:"
echo "     1. Add your CLAUDE.md to the project root"
echo "     2. cp .env.example .env → fill in ANTHROPIC_API_KEY"
echo "     3. claude mcp add github -- gh"
echo "     4. claude mcp add context7 -- npx -y @upstash/context7-mcp@latest"
echo "     5. claude mcp add playwright -- npx -y @playwright/mcp@latest"
echo "     6. echo 'export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1' >> ~/.zshrc && source ~/.zshrc"
echo "     7. cd $(pwd) && claude"
echo "     8. /plugin install frontend-design@claude-plugins-official"
echo "     9. /plugin install context7@claude-plugins-official"
echo "    10. Shift+Tab → Plan Mode → 'Read CLAUDE.md and plan the Day 1 scaffold'"
echo ""
echo "  🌿 Your Digital Garden is ready to grow."
echo ""
