#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
BACKUP="${1:-}"
if [ -z "$BACKUP" ] || [ ! -f "$BACKUP/database.dump" ] || [ ! -f "$BACKUP/uploads.tar.gz" ]; then
  echo "Usage: $0 <backup-directory> (must contain database.dump and uploads.tar.gz)" >&2
  exit 2
fi
if ! docker compose ps --status running --services | grep -qx db; then
  echo "PostgreSQL service 'db' is not running. Start it with: docker compose up -d db" >&2
  exit 1
fi
cat <<'EOF'
WARNING: This overwrites database objects in the configured local ThoughtBuilding database.
Stop the web app first and ensure you selected the intended backup and database.
EOF
read -r -p "Type RESTORE to continue: " CONFIRM
if [ "$CONFIRM" != "RESTORE" ]; then
  echo "Restore cancelled."
  exit 1
fi

printf 'Restoring database...\n'
docker compose exec -T db pg_restore -U thoughtbuilding -d thoughtbuilding --clean --if-exists --no-owner < "$BACKUP/database.dump"
if [ -d public/uploads ]; then
  mv public/uploads "public/uploads.pre-restore-$(date -u +%Y%m%dT%H%M%SZ)"
fi
mkdir -p public
tar -xzf "$BACKUP/uploads.tar.gz" -C public
printf 'Restore complete. Start the app and verify articles, profiles, and uploaded images.\n'
