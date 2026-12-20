#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST="${1:-backups/thoughtbuilding-${STAMP}}"
mkdir -p "$DEST"

if ! docker compose ps --status running --services | grep -qx db; then
  echo "PostgreSQL service 'db' is not running. Start it with: docker compose up -d db" >&2
  exit 1
fi

printf 'Dumping PostgreSQL database...\n'
docker compose exec -T db pg_dump -U thoughtbuilding -d thoughtbuilding --format=custom > "$DEST/database.dump"
if [ -d public/uploads ]; then
  printf 'Archiving local uploads...\n'
  tar -C public -czf "$DEST/uploads.tar.gz" uploads
else
  printf 'No public/uploads folder found; recording empty upload archive.\n'
  EMPTY_DIR="$(mktemp -d)"
  mkdir -p "$EMPTY_DIR/uploads"
  tar -C "$EMPTY_DIR" -czf "$DEST/uploads.tar.gz" uploads
  rmdir "$EMPTY_DIR/uploads" "$EMPTY_DIR"
fi
cat > "$DEST/manifest.txt" <<EOF
ThoughtBuilding backup
Created UTC: $STAMP
Database: PostgreSQL custom-format dump
Uploads: public/uploads tar.gz
EOF
chmod 600 "$DEST/database.dump" "$DEST/uploads.tar.gz" "$DEST/manifest.txt"
printf 'Backup created: %s\n' "$DEST"
