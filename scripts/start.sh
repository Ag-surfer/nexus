#!/bin/sh
set -e

echo "[nexus] Starting production server..."

# Ensure data directory exists (for mounted volumes)
mkdir -p /app/data

# If no database exists, initialize and seed
if [ ! -f /app/data/nexus.db ]; then
  echo "[nexus] No database found — initializing..."
  cd /app
  npx drizzle-kit push --force 2>/dev/null || echo "[nexus] Schema push skipped (using pre-built DB)"
  npx tsx src/services/db/seed.ts 2>/dev/null || echo "[nexus] Seed skipped"
  echo "[nexus] Database initialized."
fi

echo "[nexus] Listening on port ${PORT:-3000}"
exec node server.js
