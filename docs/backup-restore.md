# Backup and restore

ThoughtBuilding has two locally persisted data sets that must be backed up together:

1. PostgreSQL (`thoughtbuilding` database): users, articles, settings, notifications, and metadata.
2. `public/uploads/`: locally uploaded profile and article images.

Do not put backups in Git or a publicly served directory. Store production backups encrypted and outside the app host, with access limited to trusted operators.

## Local backup

Requirements: Docker Compose and a running `db` service.

```bash
docker compose up -d db
./scripts/backup-local.sh
# Or choose an output directory:
./scripts/backup-local.sh /safe/path/thoughtbuilding-backup-2026-12-20
```

The script creates a timestamped backup directory containing:

- `database.dump` — PostgreSQL custom-format dump.
- `uploads.tar.gz` — `public/uploads/` archive (empty if no uploads exist).
- `manifest.txt` — backup format and timestamp.

The script uses the credentials declared by the local Compose service. It does not back up `.env`; keep secrets in a separate secret manager or encrypted operator backup.

## Restore locally

1. Stop the web app so users cannot write during restore.
2. Confirm `.env` points to the intended local database and start Postgres:

   ```bash
   docker compose up -d db
   ```

3. Restore the selected backup. The script asks for explicit confirmation before modifying the database:

   ```bash
   ./scripts/restore-local.sh backups/thoughtbuilding-YYYYMMDDTHHMMSSZ
   ```

4. Start the app and check sign-in, article pages, profiles, and image links.

The restore command uses `pg_restore --clean --if-exists`; it replaces matching database objects in the configured database. Existing uploads are moved to a timestamped `public/uploads.pre-restore-*` directory before extraction. Remove that recovery copy only after verifying the restored site. Restores do not run migrations or seed data; they restore the database snapshot as captured.

## Production recommendations

- Use PostgreSQL-native backup tooling from a trusted host; don't expose the database port publicly.
- Schedule and monitor backups, encrypt them in transit and at rest, and define retention based on recovery objectives.
- Back up uploads consistently with the database. For larger deployments, use persistent object storage and back it up according to its provider's documented controls.
- Periodically test restores in an isolated environment. A backup is not considered reliable until a restore has been tested.
- Before upgrades, take a backup, deploy migrations, and retain the prior application image until checks pass.
