# ThoughtBuilding

**Build Thoughts. Share Ideas.**

ThoughtBuilding is a global multilingual writing and publishing community (English + বাংলা) built with Next.js, TypeScript, PostgreSQL, Prisma, and Auth.js. This repository is being implemented incrementally and is designed to run locally first.

## Current implementation status

Implemented (see `TODO.md` for remaining work):
- Next.js (App Router) + TypeScript + Tailwind + shadcn/ui-style components
- Prisma schema for core platform domains (users, roles, articles, translations, editorial reviews, comments, ranking, monetization-ready models, etc.)
- Docker Compose for local PostgreSQL
- Auth.js credentials auth (register/sign-in) with role-aware session
- English/Bengali UI message catalogs and locale switcher foundation
- Public pages: home, explore, categories, authors, article, search, about, legal pages
- Reader dashboard: bookmarks, lists, following, history, notifications, and preferences
- Author tools: article editor, autosave, revision comparison, analytics, translation submission, and earnings ledger preview
- Admin tools: review queues, user/category/tag/report/challenge/settings management, and audit viewer
- Community: comments/replies, likes, follows, reports, and writing challenges
- Email verification and password-reset flows (local console delivery; SMTP integration remains pending)
- Vitest unit tests for initial validation, RBAC, upload, article, and monetization helpers

## Prerequisites (local machine)

- Node.js 20+
- npm 10+ (or pnpm/yarn)
- Docker + Docker Compose

## Local development (recommended)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create env file**
   ```bash
   cp .env.example .env
   ```
   Set a strong `AUTH_SECRET` (e.g. `openssl rand -base64 32`).

3. **Start PostgreSQL (Docker)**
   ```bash
   docker compose up -d db
   ```

4. **Apply database migrations**
   ```bash
   npm run db:migrate:deploy
   ```

5. **Seed demo data**
   ```bash
   npm run db:seed
   ```

6. **Start the app**
   ```bash
   npm run dev
   ```

7. Open http://localhost:3000

## Demo accounts (after seeding)

- Admin: `admin@thoughtbuilding.local` / `Admin12345!`
- Author: `author@thoughtbuilding.local` / `Author12345!`

## Editorial workflow (current slice)

1. Sign in as author
2. Go to Dashboard -> Create article
3. Save draft / Submit for review
4. Sign in as admin
5. Open Admin -> Editorial review queue
6. Mark under review / request changes / approve / publish

## Useful scripts

- `npm run dev` - start Next.js dev server
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - lint
- `npm run typecheck` - TypeScript check
- `npm run test` - run tests (Vitest)
- `npm run db:migrate` - create/apply dev migration
- `npm run db:migrate:deploy` - apply migrations (deploy/prod)
- `npm run db:seed` - seed local demo data
- `npm run db:studio` - open Prisma Studio

## Backup and self-hosting

- `docs/backup-restore.md` describes the local PostgreSQL + uploads backup scripts and restore process.
- `docs/self-hosting.md` covers production environment variables, deployment, uploads, and operational security.
- `./scripts/backup-local.sh [output-directory]` creates a DB and upload backup.
- `./scripts/restore-local.sh <backup-directory>` restores after explicit confirmation; stop the app first.

## Docker (full local stack, optional)

The compose file includes an optional `web` service (profile `full`). Typical local workflow is to run only DB in Docker and app on host.

If you want to run both:
```bash
cp .env.example .env
docker compose --profile full up --build
```
Make sure `.env` is configured appropriately (the compose file overrides `DATABASE_URL` for the web container).

## Local uploads

During development, uploads are intended to be stored under `public/uploads/` (gitignored). Production should use an object storage/CDN-backed adapter.

## Project docs

- `docs/PLAN.md` - product/master plan
- `docs/ARCHITECTURE.md` - architecture, structure, DB design notes
- `docs/backup-restore.md` - backup and restore
- `docs/self-hosting.md` - self-hosting operations guide
- `TODO.md` - implementation tracker

## Notes

- This project is designed to run on `localhost` first (no domain/hosting required).
- Email verification/reset is local-dev friendly for now; SMTP is optional and not required for core local development.
- Do not commit secrets. Use `.env` locally.
