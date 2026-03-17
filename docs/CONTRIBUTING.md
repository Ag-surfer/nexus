# Contributing to NEXUS

Thank you for your interest in contributing to NEXUS! This guide will help you get started.

## Development Workflow

1. Fork the repository and clone your fork
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes following the conventions below
4. Test your changes: `npm run test:e2e`
5. Commit with conventional format: `feat: add my feature`
6. Push and open a pull request

## Conventions

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add OAuth2 login
fix: prevent null pointer in auth middleware
docs: update API authentication guide
refactor: extract token validation logic
test: add coverage for edge cases
chore: update dependencies
```

### Code Style

- TypeScript strict mode
- Functional components with explicit return types
- `cn()` utility for className merging
- Framer Motion for all animations
- Drizzle ORM for all database operations (no raw SQL)
- Zod for all external data validation

### File Naming

- Components: `kebab-case.tsx` (e.g., `hero-section.tsx`)
- Services: `kebab-case.ts` (e.g., `spaced-repetition.ts`)
- Types: Co-located with their module

### Component Guidelines

- Single export per file
- Accept `className` prop
- Use `cn()` for class merging
- < 150 lines per component
- Framer Motion entrance animations
- Skeleton loader in corresponding `loading.tsx`

## Project Structure

See [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) for detailed architecture documentation.

## Getting Help

- Open an issue for bugs or feature requests
- Check existing issues before creating new ones
- Include reproduction steps for bug reports
