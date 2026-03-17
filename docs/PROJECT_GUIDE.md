# NEXUS Project Guide

Complete technical guide for developers working on or extending the NEXUS platform.

---

## Table of Contents

1. [Development Setup](#development-setup)
2. [Architecture Deep Dive](#architecture-deep-dive)
3. [Agent System](#agent-system)
4. [Database & ORM](#database--orm)
5. [Service Layer](#service-layer)
6. [Component Patterns](#component-patterns)
7. [Theming & Design System](#theming--design-system)
8. [Lab System](#lab-system)
9. [Gamification Engine](#gamification-engine)
10. [Grokpedia & Knowledge System](#grokpedia--knowledge-system)
11. [Testing](#testing)
12. [Deployment](#deployment)
13. [Extending NEXUS](#extending-nexus)

---

## Development Setup

### Prerequisites

| Tool | Version | Required | Purpose |
|------|---------|----------|---------|
| Node.js | 22+ | Yes | Runtime |
| npm | 10+ | Yes | Package manager |
| OrbStack | Latest | No | Container execution for labs |
| Docker | 24+ | No | Alternative to OrbStack |
| Anthropic API Key | -- | No | AI agent execution (mock fallback available) |

### First-Time Setup

```bash
git clone https://github.com/Ag-surfer/nexus.git
cd nexus
npm install

# Optional: configure environment
cp .env.example .env
# Add ANTHROPIC_API_KEY=sk-ant-... if you have one

# Initialize database
npm run db:push    # Push schema to SQLite
npm run db:seed    # Seed demo data

# Start development
npm run dev        # Next.js on port 3000
npm run dev:pty    # WebSocket PTY server on port 3001 (for lab terminals)
# Or both at once:
npm run dev:full
```

### Database Management

```bash
npm run db:push     # Apply schema changes (creates data/nexus.db)
npm run db:seed     # Seed all tables with demo data (idempotent - clears first)
npm run db:studio   # Open Drizzle Studio GUI at https://local.drizzle.studio
```

The SQLite database lives at `data/nexus.db`. It's gitignored -- every developer creates their own via `db:push` + `db:seed`.

---

## Architecture Deep Dive

### Request Flow

```
Browser
  |
  v
Next.js App Router (src/app/)
  |
  +--> Server Components (pages) --> Services (src/services/) --> SQLite
  |
  +--> API Routes (src/app/api/) --> Services --> SQLite
  |                                |
  |                                +--> Agent Router --> Agent Runner --> Claude API
  |
  +--> Client Components (src/components/) --> API Routes (fetch/SSE/WebSocket)
```

### Key Design Principles

1. **Server-first rendering** -- Pages are server components that fetch data directly from services. Client components handle interactivity.

2. **Deterministic services** -- The `src/services/` layer contains zero AI calls. All business logic (XP calculation, level thresholds, achievement triggers, SM-2 scheduling) is pure, testable math.

3. **Agent isolation** -- AI agents live in `src/agents/` with their own prompts, tools, and output schemas. The runner handles API calls and mock fallback. Services never call agents directly.

4. **Mock-first development** -- Every agent has mock output in `runner.ts`. The entire app works without an API key, including streaming tutor responses.

5. **Single-user simplicity** -- NEXUS uses a singleton `progress` table. There's no auth layer -- it's designed as a personal learning tool. Multi-user support would require adding auth + per-user foreign keys.

### Module Boundaries

| Module | Responsibility | Can Call |
|--------|---------------|----------|
| `app/` (pages) | Rendering, routing | `services/`, `components/` |
| `app/api/` (routes) | HTTP interface | `services/`, `agents/` |
| `agents/` | AI orchestration | Claude API, `services/` (for context) |
| `services/` | Business logic | `db/` (Drizzle queries) |
| `components/` | UI rendering | API routes (fetch), `lib/` utilities |
| `lib/` | Shared utilities | Nothing (leaf module) |

---

## Agent System

### How Agents Work

```
1. Client sends: POST /api/agents { action: "teach", payload: { ... } }
2. router.ts maps "teach" -> "socrates"
3. invokeAgent() calls invokeSocrates(input)
4. Agent builds: system prompt + user prompt + tools + output schema
5. runner.ts calls Claude API (or returns mock if no API key)
6. Response validated against Zod schema
7. Agent may call services to persist data (e.g., save notes, create articles)
8. Returns: { agent, action, data, timestamp }
```

### Adding a New Agent

1. Create directory: `src/agents/myagent/`
2. Create files:
   - `index.ts` -- Main invocation logic
   - `prompt.ts` -- System and user prompt builders
   - `tools.ts` -- Tool definitions (optional)
   - `schema.ts` -- Zod output schemas
3. Register in `router.ts`:
   ```typescript
   case "my_action": return "myagent";
   // ...
   case "myagent": return invokeMyAgent(input);
   ```
4. Add to `types.ts`: `export type AgentName = "atlas" | ... | "myagent";`

### Agent Runner Configuration

- **Model:** `claude-sonnet-4-20250514`
- **Max tokens:** 4096
- **Max tool turns:** 8
- **Fallback:** Mock output when `ANTHROPIC_API_KEY` is missing or API fails

### Streaming (SOCRATES)

SOCRATES uses Server-Sent Events for real-time tutoring:

```
POST /api/agents/stream
Content-Type: application/json
Accept: text/event-stream

{ "action": "teach", "payload": { "lessonId": "...", "message": "..." } }

Response: text/event-stream
data: {"type":"token","content":"Let"}
data: {"type":"token","content":"'s"}
data: {"type":"token","content":" think"}
data: {"type":"done","content":"...full message..."}
```

---

## Database & ORM

### Schema Location

`src/services/db/schema.ts` -- All 16 tables defined with Drizzle ORM.

### Table Relationships

```
learning_paths
  └── lessons (pathId FK)
       ├── tutor_messages (lessonId FK)
       ├── review_items (lessonId FK)
       └── lab_sessions (lessonId FK, nullable)

progress (singleton)
daily_activity (date PK)
achievements
agent_activity
notifications
challenge_records

notes (independent, with optional pathId/lessonId)

garden_plants (pathId FK)

grokpedia_articles
  ├── grokpedia_sources (articleId FK, CASCADE)
  └── grokpedia_backlinks (fromArticleId FK, toArticleId FK, CASCADE)
```

### Query Patterns

All database queries use Drizzle ORM -- no raw SQL. Queries are organized by domain:

```typescript
// src/services/db/queries/
import { db } from "../index";
import { lessons, learningPaths } from "../schema";

// Synchronous (better-sqlite3 is sync)
export function getLessonsByPath(pathId: string) {
  return db.select().from(lessons)
    .where(eq(lessons.pathId, pathId))
    .orderBy(asc(lessons.order))
    .all();
}
```

### Migrations

NEXUS uses `drizzle-kit push` (schema push) rather than migration files. This is appropriate for SQLite where the DB is local and disposable.

```bash
# After changing schema.ts:
npm run db:push    # Apply changes
npm run db:seed    # Re-seed if needed
```

---

## Service Layer

Services are **deterministic** -- no AI calls, no randomness, no network requests (except OrbStack/Docker for labs).

### Gamification Services

**XP Calculation (`gamification/xp.ts`)**
```typescript
calculateXp({ baseXp, isFirstAttempt, streakDays, perfectScore })
// baseXp * (firstAttempt ? 1.25 : 1) * streakBonus * (perfect ? 1.5 : 1)
```

**Level Thresholds (`gamification/levels.ts`)**
```typescript
// Level 1: 0 XP, Level 2: 100 XP, Level 10: 2500 XP, Level 50: 50000 XP
getLevelForXp(totalXp)  // Returns { level, title, xpForNext, progress }
```

**SM-2 Algorithm (`gamification/spaced-repetition.ts`)**
```typescript
// quality: 0 (blackout) to 5 (perfect)
calculateNextReview({ easinessFactor, interval, repetitions, quality })
// Returns { easinessFactor, interval, repetitions, nextReviewDate }
```

**Streak System (`gamification/streaks.ts`)**
- Calculates current and longest streak from `daily_activity`
- Streak freeze: purchased for 500 XP, auto-used on missed day
- Freeze used date tracked to prevent double-use

### Sandbox Services

**Session Manager (`sandbox/session-manager.ts`)**
- Deduplicates: won't create a second session for the same template
- Expiry: 60-minute default, up to 3 extensions of 30 minutes each
- Heartbeat: sessions without heartbeat for 5+ minutes are eligible for cleanup
- Cleanup: background sweep terminates expired sessions

**OrbStack Integration (`sandbox/orbstack.ts`)**
- `createContainer(template)` -- Pull image, create VM, run provision.sh
- `execCommand(containerId, command)` -- Execute in container
- `listFiles(containerId, path)` -- Browse container filesystem
- `destroyContainer(containerId)` -- Clean shutdown
- All calls have 30-second timeout and error recovery

---

## Component Patterns

### File Structure

Each component follows this pattern:

```typescript
"use client"; // if it needs interactivity

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MyComponentProps {
  data: SomeType;
  className?: string;
}

export function MyComponent({ data, className }: MyComponentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("base-classes", className)}
    >
      {/* content */}
    </motion.div>
  );
}
```

### Conventions

- **Single default export** per component file
- **`className` prop** on every component for composition
- **`cn()` utility** for class merging (clsx + tailwind-merge)
- **Framer Motion** on every component (entrance + hover + interaction)
- **Serif headings, sans body, mono code** -- consistent typography
- **< 150 lines** per component file

### Glass Card Pattern

```typescript
<div className="bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle rounded-2xl p-4">
  {/* content */}
</div>
```

### Domain Color System

| Domain | Color | Token |
|--------|-------|-------|
| CS | Gold | `text-garden-gold` |
| Infrastructure | Cyan | `text-garden-cyan` |
| Security | Rose | `text-garden-rose` |
| AI/ML | Violet | `text-garden-violet` |

### Empty States

Every list/collection has an empty state with:
- Botanical icon
- Warm, encouraging message
- CTA button to take action

### Skeleton Loaders

Every page has `loading.tsx` with `bg-garden-surface-hover animate-pulse` shapes matching the page layout.

---

## Theming & Design System

### Color Tokens (Tailwind v4)

Defined in `src/app/globals.css` via CSS custom properties:

```css
/* Dark theme (default) */
--garden-bg: #0a0f0d;
--garden-surface: #111916;
--garden-surface-hover: #1a2420;
--garden-border-subtle: rgba(255, 255, 255, 0.06);
--garden-text: #e8ede6;
--garden-muted: #7c8a75;
--garden-gold: #f59e0b;
--garden-green: #22c55e;
--garden-cyan: #00d4ff;
--garden-rose: #f87171;
--garden-violet: #a855f7;

/* Light theme (toggled in settings) */
--garden-bg: #faf8f5;
--garden-surface: #ffffff;
/* ... warm botanical palette */
```

### Theme Switching

- Toggle in Settings page
- Persisted to `localStorage`
- Flash-free hydration via `<script>` in `<head>`
- Uses `next-themes` for SSR compatibility

### Typography

| Usage | Font Stack |
|-------|-----------|
| Headings | `font-serif` (Georgia, serif) |
| Body text | `font-sans` (system) |
| Code/data | `font-mono` (Menlo, monospace) |

---

## Lab System

### Execution Flow

```
User clicks "Start Lab" on /labs/[templateId]
  |
  v
POST /api/sandbox/create { templateId }
  |
  v
session-manager.ts: check for existing session, create if none
  |
  v
orbstack.ts: pull image -> create container -> run provision.sh
  |
  v
Lab UI renders: terminal (WebSocket) + objectives panel + file browser
  |
  v
User works... heartbeat every 30s, extend button at 10min warning
  |
  v
User clicks "Validate" -> POST /api/sandbox/validate -> runs validate.sh
  |
  v
All objectives pass -> POST /api/lessons/[id]/complete -> XP awarded
```

### WebSocket Terminal

The PTY server (`server/ws-pty.ts`) runs alongside Next.js on port 3001:

```
Browser (xterm.js) <--WebSocket--> ws-pty.ts <--spawn--> child_process (bash/orb exec)
```

Features:
- Garden-themed terminal colors
- Connection status indicator
- Auto-reconnect with exponential backoff
- Fullscreen mode
- Idle timeout (30 minutes)

### Runtime Detection

The lab system detects available container runtimes:

1. **OrbStack** -- Preferred. Uses `orb` CLI for lightweight VMs.
2. **Docker** -- Fallback. Uses `docker` CLI.
3. **Mock mode** -- No container runtime. Shows simulated terminal with mock responses.

---

## Gamification Engine

### XP Sources

| Source | Base XP | Bonuses |
|--------|---------|---------|
| Lesson completion | 50-200 | +25% first attempt, +streak bonus, +50% perfect |
| Lab completion | 100-300 | Based on template total_xp |
| Review session | 10/card | Quality-based multiplier |
| Challenge mode | Score-based | Combo multiplier (1x/1.5x/2x/3x) |
| Daily quest bonus | 25-100 | Per quest tier |

### Level System

50 levels with exponential XP scaling:
- Level 1-5: 0-500 XP (Seedling)
- Level 6-10: 500-2,500 XP (Sprout)
- Level 11-20: 2,500-10,000 XP (Sapling)
- Level 21-35: 10,000-25,000 XP (Oak)
- Level 36-50: 25,000-50,000 XP (Ancient)

### Achievement Categories

| Category | Examples |
|----------|---------|
| Milestones | First lesson, first path, first lab |
| Streaks | 7-day, 30-day, 100-day streak |
| Volume | 10/50/100 lessons completed |
| Mastery | 90%+ mastery score, all objectives in lab |
| Levels | Reach level 5, 10, 25, 50 |
| Reviews | 100/500 review cards completed |
| Special | Night owl (study after 10pm), speed demon (challenge mode) |

### Daily Quests

4 quests generated daily (reset at midnight UTC):
1. XP-based (earn X XP today)
2. Streak-based (maintain streak)
3. Review-based (complete X reviews)
4. Activity-based (study for X minutes)

### Growth Garden

Each learning path spawns a plant in the garden:
- **Species:** Sprout, Sapling, Oak, Mycelium (domain-mapped)
- **Growth stages:** seed -> sprout -> young -> mature -> blooming -> ancient
- **Vibrancy:** Based on recent activity and mastery scores
- **Visual:** 2D garden with positioned plants, stem height, leaf/flower count

---

## Grokpedia & Knowledge System

### Article Lifecycle

```
User enters topic in Generate dialog
  |
  v
POST /api/grokpedia { topic, domain }
  |
  v
HERMES agent:
  1. deepSearch(topic) -- crawl Reddit, HN, SO, DEV.to, GitHub
  2. Claude synthesizes article with GrokpediaArticleSchema
  3. createArticle() -- save to grokpedia_articles
  4. createSources() -- save citations to grokpedia_sources
  5. detectAndCreateBacklinks() -- parse [[wikilinks]], create grokpedia_backlinks
  |
  v
Article appears in Grokpedia with sources, backlinks, and knowledge graph node
```

### Full-Text Search

SQLite FTS5 virtual table synced via triggers:

```sql
-- Auto-created on first search query
CREATE VIRTUAL TABLE grokpedia_fts USING fts5(title, summary, content, content=grokpedia_articles);
-- Triggers keep FTS in sync on INSERT/UPDATE/DELETE
```

### Wikilink Resolution

Articles reference each other with `[[Topic Title]]` syntax:
1. `detectAndCreateBacklinks()` scans article content for `[[...]]` patterns
2. Each wikilink is resolved by slug match or case-insensitive title match
3. Matched links become bidirectional backlink records
4. Unresolved links are tracked as "wanted pages"

### Knowledge Graph

Force-directed graph layout:
- **Nodes:** All published articles (positioned by domain)
- **Edges:** Backlink connections (dotted cyan lines)
- **Interactivity:** Hover to highlight, click to navigate
- **Layout:** 30-iteration force simulation (repulsion + edge attraction + centering)

---

## Testing

### E2E Tests (Playwright)

```bash
# Install browsers (first time)
npx playwright install

# Run all tests
npm run test:e2e

# Run specific test
npx playwright test e2e/dashboard.spec.ts

# Debug mode
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui
```

**Configuration** (`playwright.config.ts`):
- Single worker (SQLite concurrency)
- Auto-starts `npm run dev` (reuses existing)
- HTML reporter
- Traces captured on first retry

### Manual Testing Checklist

- [ ] Dashboard loads with hero section, quests, paths
- [ ] Start a learning path from Learn page
- [ ] Open lesson and interact with tutor
- [ ] Complete a review session
- [ ] Create and edit a note with wikilinks
- [ ] Search via Cmd+K command palette
- [ ] Generate a Grokpedia article
- [ ] Start a challenge mode
- [ ] Toggle light/dark theme
- [ ] Start a lab session (requires OrbStack/Docker)

---

## Deployment

### Docker

```bash
# Build image
docker build -t nexus .

# Run with persistent data
docker run -p 3000:3000 \
  -v nexus-data:/app/data \
  -e ANTHROPIC_API_KEY=sk-ant-... \
  nexus

# Or use Docker Compose
docker compose up -d
```

### Fly.io

```bash
# First deploy
fly launch
fly volumes create nexus_data --size 1 --region sjc
fly deploy

# Subsequent deploys
fly deploy

# Set secrets
fly secrets set ANTHROPIC_API_KEY=sk-ant-...
```

### Production Considerations

- **Database:** SQLite works well for single-user. For multi-user, migrate to PostgreSQL.
- **API Key:** Set `ANTHROPIC_API_KEY` for real AI responses. Without it, mock mode works fully.
- **WebSocket:** The PTY server (`ws-pty.ts`) needs to run alongside Next.js for lab terminals.
- **Containers:** Labs require OrbStack or Docker on the host machine.

---

## Extending NEXUS

### Adding a New Page

1. Create `src/app/mypage/page.tsx` (server component)
2. Create `src/app/mypage/loading.tsx` (skeleton loader)
3. Create `src/app/mypage/error.tsx` (error boundary)
4. Add to sidebar: `src/components/layout/sidebar.tsx`
5. Add to mobile nav: `src/components/layout/mobile-nav.tsx`
6. Add to topbar: `src/components/layout/topbar.tsx`
7. Add to command palette: `src/components/command-palette.tsx`

### Adding a New Lab Template

1. Create `src/lab-templates/domain/template-id/`
2. Add `template.json` (must match Zod schema in `_schema.ts`)
3. Add `provision.sh` (runs inside container on creation)
4. Add `validate.sh` (checks objective completion)
5. Add `seed/` directory with starter files
6. Template auto-discovered -- no registration needed

### Adding a New Achievement

Edit `src/services/gamification/achievements.ts`:
```typescript
{
  id: "my_achievement",
  type: "special",
  title: "My Achievement",
  description: "Did something cool",
  icon: "trophy",
  rarity: "rare",
  check: (progress, stats) => stats.someMetric >= threshold,
}
```

### Adding a New API Route

1. Create `src/app/api/myroute/route.ts`
2. Export `GET`, `POST`, `PUT`, or `DELETE` async functions
3. Use services for business logic -- keep routes thin
4. Return `NextResponse.json()`

---

## Troubleshooting

### Common Issues

**"Port 3000 already in use"**
```bash
lsof -i :3000 -t | xargs kill
```

**Database not found**
```bash
npm run db:push && npm run db:seed
```

**Labs show "No runtime detected"**
- Install OrbStack (macOS) or Docker
- Ensure `orb` or `docker` is in your PATH

**Agent responses are mock/generic**
- Set `ANTHROPIC_API_KEY` in `.env`
- Check Settings page -- agent status shows "live" or "mock"

**Terminal not connecting in labs**
- Ensure PTY server is running: `npm run dev:pty`
- Check port 3001 is available
