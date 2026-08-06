#!/usr/bin/env bash
#
# Pre-deploy gate: proves the migrate + seed path against real Postgres before
# anything is merged.
#
# Scenarios covered:
#   1. fresh empty database  → all migrations apply
#   2. v2 production replica → bridge applies, data preserved, writes still work
#   3. Payload reads every collection/global on both (catches "migrate green but
#      the page 500s" schema drift)
#   4. config-vs-migrations drift diff
#   5. the post-deploy seed endpoint, run twice
#   6. the page globals actually get filled (a green seed that leaves them empty
#      ships a site rendering code fallbacks with no imagery)
#   7. legacy pre-versions articles are filled when empty and preserved when not
#
# Usage:  PGHOST=127.0.0.1 PGUSER=$(whoami) ./scripts/verify-deploy.sh
set -euo pipefail

PGHOST="${PGHOST:-127.0.0.1}"
PGUSER="${PGUSER:-$(whoami)}"
PREFIX="${PREFIX:-atcon_verify}"

FRESH_DB="${PREFIX}_fresh"
BRIDGE_DB="${PREFIX}_bridge"
SCRATCH_DB="${PREFIX}_scratch"
SITE_DB="${PREFIX}_site"
LEGACY_DB="${PREFIX}_legacy"

uri() { echo "postgres://${PGUSER}@${PGHOST}:5432/$1"; }

recreate() {
  dropdb -h "$PGHOST" -U "$PGUSER" --if-exists "$1" >/dev/null 2>&1 || true
  createdb -h "$PGHOST" -U "$PGUSER" "$1"
}

step() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }

step "unit tests"
npx vitest run

step "scenario 1/7 — fresh empty database"
recreate "$FRESH_DB"
TEST_DATABASE_URI="$(uri "$FRESH_DB")" npx tsx scripts/verify-migrate-fresh.ts

step "scenario 2/7 — Payload reads on the fresh database"
TEST_DATABASE_URI="$(uri "$FRESH_DB")" npx tsx scripts/verify-payload-read.ts

step "scenario 3/7 — v2 production replica bridge"
recreate "$BRIDGE_DB"
TEST_DATABASE_URI="$(uri "$BRIDGE_DB")" npx tsx scripts/verify-migrate-bridge.ts

step "scenario 4/7 — Payload reads on the migrated replica"
TEST_DATABASE_URI="$(uri "$BRIDGE_DB")" npx tsx scripts/verify-payload-read.ts

step "scenario 5/7 — schema drift: Payload config vs migrations"
recreate "$SCRATCH_DB"
SCRATCH_DATABASE_URI="$(uri "$SCRATCH_DB")" npx tsx scripts/schema-push.ts
SCRATCH_DATABASE_URI="$(uri "$SCRATCH_DB")" \
  MIGRATED_DATABASE_URI="$(uri "$BRIDGE_DB")" npx tsx scripts/schema-diff.ts

step "post-deploy seed (twice, must be idempotent)"
TEST_DATABASE_URI="$(uri "$BRIDGE_DB")" npx tsx scripts/verify-seed.ts

step "page globals get filled, and stay editor-owned on re-run"
recreate "$SITE_DB"
TEST_DATABASE_URI="$(uri "$SITE_DB")" npx tsx scripts/verify-migrate-bridge.ts >/dev/null
TEST_DATABASE_URI="$(uri "$SITE_DB")" npx tsx scripts/verify-seed-site.ts

step "legacy articles: filled when empty, preserved when not"
recreate "$LEGACY_DB"
TEST_DATABASE_URI="$(uri "$LEGACY_DB")" npx tsx scripts/verify-migrate-fresh.ts >/dev/null
TEST_DATABASE_URI="$(uri "$LEGACY_DB")" npx tsx scripts/verify-seed-legacy.ts

printf '\n\033[1;32mDEPLOY VERIFICATION PASSED\033[0m\n'
