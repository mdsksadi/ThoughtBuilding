# Self-hosting guide

This guide describes a production-shaped deployment while keeping the core application self-hostable. It is not a turnkey hardened deployment recipe; operators remain responsible for host security, privacy obligations, availability, and backups.

## Requirements

- A supported Node.js release (see `package.json` engines) or Docker.
- PostgreSQL 16 or compatible, on a private network.
- A persistent writable volume for local uploads if using filesystem storage.
- A reverse proxy with HTTPS for public deployments.

No paid service is required to run the core app. SMTP, object storage, analytics, and payment providers are optional integrations; payments are not enabled by this application version.

## Configure secrets and URLs

Create a production environment file outside the repository. Never commit it or put it under `public/`.

```env
NODE_ENV=production
DATABASE_URL=postgresql://APP_USER:LONG_RANDOM_PASSWORD@DB_PRIVATE_HOST:5432/DB_NAME?schema=public
AUTH_SECRET=GENERATE_A_UNIQUE_RANDOM_SECRET
AUTH_TRUST_HOST=true
AUTH_URL=https://your-host.example
APP_URL=https://your-host.example
NEXT_PUBLIC_APP_URL=https://your-host.example
DEFAULT_LOCALE=en
SUPPORTED_LOCALES=en,bn
```

Generate `AUTH_SECRET` with a cryptographically secure random generator (for example `openssl rand -base64 32`). Use a dedicated least-privilege database role, restrict DB network access to the app host, and rotate secrets through your secret-management process. Do not use the development credentials from `.env.example` in production.

Email verification and password-reset links currently use the local console fallback; configure/implement a trusted mail delivery adapter before relying on account recovery in a public deployment. Do not expose application logs to end users because those links are sensitive.

## Deploy with Docker Compose

The included Compose file is intended primarily for local development. Before public deployment, review it and provide production-specific overrides for database credentials, private networking, persistent volumes, health checks, TLS/reverse proxy, and secret injection. The sample database password and published port must not be used as-is on a public host.

A typical app image workflow is:

1. Build the production image from a reviewed commit.
2. Provide production environment variables securely at runtime.
3. Ensure PostgreSQL and persistent upload storage are ready.
4. Apply migrations with `npm run db:migrate:deploy` (or the equivalent command inside the image) as a controlled release step.
5. Start the app behind the HTTPS reverse proxy and verify public, auth, dashboard, and admin routes.

Do not run `npm run db:seed` in production; the seed includes local demo accounts and development content.

## Upload persistence

The default local upload path is `public/uploads`. Mount it on durable storage and include it in backup/restore procedures. The current filesystem adapter is suitable for local and small single-node self-hosted use; multi-replica deployments should replace it with a shared object-storage adapter before scaling horizontally.

## Operations and security checklist

- Keep Next.js, Node.js, PostgreSQL, and the host OS patched.
- Terminate HTTPS at a maintained reverse proxy and enforce secure cookies.
- Keep PostgreSQL private; use firewall rules and least-privilege credentials.
- Restrict admin access, use strong unique passwords, and review audit logs.
- Configure log retention and protect logs; never log passwords or expose reset/verification links.
- Set upload and request limits at both proxy and app layers.
- Back up the DB and uploads, encrypt backups, and test restores (see `backup-restore.md`).
- Configure SMTP before public operation; verify sender identity and deliverability.
- Monitor disk, database connections, application errors, and backup completion.
- Review privacy, terms, cookie, data deletion, and jurisdictional obligations before accepting public users.
- Do not enable payments or record payment credentials; provider integration is only a future-facing placeholder.

## Updating

1. Read the release notes and inspect migrations.
2. Take and verify a backup.
3. Deploy the reviewed application version and run `prisma migrate deploy`.
4. Run smoke checks and review application logs.
5. Keep a rollback plan. Database migrations may not be reversible; restore from backup if required.
