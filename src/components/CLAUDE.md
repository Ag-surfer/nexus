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
