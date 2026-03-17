FROM node:22-alpine AS base

# ── Dependencies ──────────────────────────────────────────────
FROM base AS deps
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ── Builder ───────────────────────────────────────────────────
FROM base AS builder
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Create data directory for SQLite
RUN mkdir -p data

# Push schema and seed
RUN npx drizzle-kit push --force
RUN npx tsx src/services/db/seed.ts

# Build Next.js (standalone output)
RUN npm run build

# ── Runner ────────────────────────────────────────────────────
FROM base AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone build (includes node_modules it needs)
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copy seeded SQLite database to a staging location
# (actual /app/data may be a mounted volume, so we copy at runtime if empty)
COPY --from=builder /app/data ./data-seed

# better-sqlite3 native addon — copy from builder where it was compiled for Alpine
COPY --from=builder /app/node_modules/better-sqlite3 ./node_modules/better-sqlite3
COPY --from=builder /app/node_modules/bindings ./node_modules/bindings
COPY --from=builder /app/node_modules/file-uri-to-path ./node_modules/file-uri-to-path

# Create data dir and set ownership for writable directories
RUN mkdir -p /app/data
RUN chown -R nextjs:nodejs /app/data /app/data-seed
RUN chown -R nextjs:nodejs /app/.next

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["/bin/sh", "-c", "if [ ! -f /app/data/nexus.db ]; then cp /app/data-seed/nexus.db /app/data/nexus.db 2>/dev/null || true; fi && node server.js"]
