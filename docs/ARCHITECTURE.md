# ThoughtBuilding Architecture (Phase 1 Foundation)

## 1. Overview

ThoughtBuilding is a local-first, monolithic Next.js application using the App Router. It is designed to evolve into a production self-hosted platform without changing core product boundaries.

**Chosen baseline (Phase 1):**
- **Frontend/UI:** Next.js + React + TypeScript + Tailwind + shadcn/ui-style components
- **Backend:** Next.js Server Components, Route Handlers, and Server Actions
- **DB:** PostgreSQL + Prisma ORM
- **Auth:** Auth.js (NextAuth v5) with credentials provider (Prisma Adapter)
- **i18n:** `next-intl` (EN/BN UI messages), DB-backed article language/translations
- **Local uploads:** filesystem (`public/uploads`) behind a simple storage boundary (to be abstracted later)

This keeps local development simple (`localhost` + Docker Postgres) while preserving clear seams for future services (email, object storage, payments, search indexing).

## 2. Folder Structure

```text
.
├── docs/
│   ├── PLAN.md
│   └── ARCHITECTURE.md
├── prisma/
│   ├── schema.prisma          # Data model
│   └── seed.ts                # Local seed data
├── public/
│   └── uploads/               # Local-dev uploaded files (gitignored)
├── src/
│   ├── app/
│   │   ├── (public)/          # Public site routes (home, explore, article, etc.)
│   │   ├── admin/             # Admin dashboard (RBAC-protected)
│   │   ├── dashboard/         # Reader/Author dashboard (auth-protected)
│   │   ├── api/               # Route handlers (auth, newsletter, future APIs)
│   │   ├── auth/              # Sign-in/up pages
│   │   ├── globals.css
│   │   ├── layout.tsx         # Root layout (theme + i18n provider)
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── branding/          # Brand mark/logo components
│   │   ├── layout/            # Header/footer/theme/language switcher
│   │   ├── providers/         # Theme/provider wrappers
│   │   └── ui/                # Reusable UI primitives (shadcn-style)
│   ├── lib/
│   │   ├── auth.ts            # Auth.js config
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── utils.ts           # Shared helpers
│   │   └── i18n/              # Locale config/request
│   ├── messages/              # EN/BN UI message catalogs
│   ├── server/
│   │   └── actions/           # Server actions (auth, future mutations)
│   └── types/                 # Type augmentations (NextAuth)
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

## 3. Domain / Module Boundaries (planned)

- **Identity & Access:** users, profiles, roles, permissions, sessions
- **Publishing:** articles, revisions, translations, categories, tags, editorial reviews
- **Community:** comments, likes, bookmarks, reading lists, follows, notifications, reports
- **Discovery:** search/filtering, trending/editor picks, leaderboards
- **Reputation:** author scores, achievements, challenge submissions
- **Monetization (future-ready):** monetization accounts, transactions, payout-ready records
- **Platform Ops:** settings, audit logs, moderation controls

## 4. Database Design (high-level)

### Core relationships
- `User 1..1 Profile`
- `User *..* Role` via `UserRole` (RBAC)
- `Role *..* Permission` via `RolePermission`
- `User (author) 1..* Article`
- `Category 1..* Article`
- `Article *..* Tag` via `ArticleTag`
- `Article 1..* ArticleRevision`
- `Article 1..* EditorialReview` (review history)
- `Article 1..* Comment` (threaded via `parentId`)
- `User 1..* Comment/Like/Bookmark/ReadingList/Notification/Report`
- `Article 1..* Like/Bookmark/ArticleView`
- `ReadingList 1..* ReadingListItem *..1 Article`
- `User (follower) *..* User (following)` via `Follow`
- `User 1..1 AuthorScore`
- `User *..* Achievement` via `AuthorAchievement`
- `WritingChallenge 1..* ChallengeSubmission *..1 Article`
- `User 1..1 MonetizationAccount 1..* Transaction`

### Translation strategy
The schema supports two compatible approaches (for migration flexibility):
1. **`Article.originalArticleId` self-relation** for grouping original + translated article records (simple URL-per-language records).
2. **`ArticleTranslation` table** for managed translation payloads per article.

Phase 2+ will standardize on one user-facing flow (likely article-record-per-language linked by `originalArticleId`) while keeping schema compatibility.

### Integrity & performance notes
- Unique constraints: user email, profile username, role name, category/tag slugs, article slug, like/bookmark uniqueness, follow uniqueness.
- Indexes on status/date/foreign keys for feeds, dashboards, moderation queues.
- `Article.content` stored as JSON (Tiptap document) + `contentText` for search/reading-time.
- Counter-like metrics should be derived from source tables (likes/comments/bookmarks/views) or reconciled by jobs; do not trust client-provided counters.

## 5. Auth & RBAC (foundation)

- Auth.js credentials login uses Prisma `User` + bcrypt password hash.
- JWT session includes `user.id` and `roles` for quick UI gating.
- **Server-side authorization is the source of truth** (layouts/server actions/route handlers).
- Planned roles: `READER`, `AUTHOR`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`.
- Admin/moderation actions will write `AuditLog` records.

## 6. Editorial Workflow

`DRAFT -> SUBMITTED -> UNDER_REVIEW -> APPROVED -> PUBLISHED`

Also supports:
- `CHANGES_REQUESTED` (author revises/resubmits)
- `REJECTED`
- `ARCHIVED`

`EditorialReview` stores decision history and reviewer notes. Only Moderator/Admin/Super Admin can approve/publish.

## 7. Multilingual Design

- UI language: `en` / `bn` via `next-intl` message catalogs and `NEXT_LOCALE` cookie.
- Content language: `Article.language` (`EN`/`BN`) and translation linkage.
- Bengali typography uses `Noto Sans Bengali` and Unicode-safe rendering.
- Future languages can be added by extending locale config + messages + seed/settings.

## 8. Local-first & Deployment Portability

- No paid external services required for core local dev.
- Postgres runs in Docker Compose; app can run on host or in Docker.
- Uploads stored locally in development.
- Environment-driven configuration (`.env.example`) for future SMTP/object storage/payment providers.
- `Dockerfile` + standalone Next.js output support containerized/self-hosted deployment later.

## 9. Security Baseline (to implement progressively)

- Password hashing (bcrypt), server-side validation (Zod), RBAC checks
- CSRF-safe patterns via framework/auth defaults + server actions
- Safe rich-text rendering/sanitization for article/comment content
- Upload MIME/size validation
- Rate limiting for auth/comments/reports (phase 2+)
- Audit logging for admin actions

## 10. Next Implementation Priorities

1. Make Phase 1 bootable in a Node+Docker environment (install/migrate/seed/run)
2. Implement RBAC guards and protected layouts
3. Build article CRUD + Tiptap editor + editorial submission flow
4. Build public article/category/author/search pages with real DB queries
5. Add comments/likes/bookmarks/follows/notifications
