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
