# ThoughtBuilding TODO (Implementation Tracker)

Based on `docs/PLAN.md`. This file tracks incremental delivery.

## Phase 1 — Architecture and Foundation (in progress)
- [x] Create project structure (Next.js App Router + TS)
- [x] Configure Tailwind + base shadcn/ui-style components
- [x] Add Prisma + PostgreSQL schema foundation
- [x] Add Docker Compose for local PostgreSQL
- [x] Add `.env.example`
- [x] Add Auth.js credentials foundation (register/sign-in)
- [x] Add EN/BN i18n foundation (messages + locale switch)
- [x] Add seed script (roles/categories/admin/demo author/demo article)
- [x] Add base docs (README/Architecture/TODO)
- [x] Add basic RBAC helpers (`src/lib/rbac.ts`)
- [x] Add editorial workflow vertical slice (draft -> submit -> review -> publish)
- [ ] Install dependencies and generate first Prisma migration in a Node-enabled environment
- [ ] Verify app boots locally end-to-end (db + migrate + seed + dev)
- [ ] Add proper email verification + password reset flows (SMTP optional/local console fallback)
- [ ] Add stronger RBAC guards/helpers for all server actions and route segments
- [ ] Add audit logging coverage for all admin actions

## Phase 2 — Public Website
- [x] Public homepage foundation
- [x] Article listing (Explore) basic real DB query
- [x] Article detail page with rich Tiptap content rendering (basic)
- [x] Category pages
- [x] Author profile pages
- [x] Search page (DB search + filters/sort/pagination basics)
- [x] Real filters/pagination/sorting for Explore/Search/Category/Author lists (basic)
- [x] SEO metadata per article/author/category page (basic metadata + canonical/OG)
- [x] Share actions / OG metadata / canonical URLs (basic share links/copy + article OG)

## Phase 3 — Reader Dashboard
- [ ] Reader dashboard shell
- [ ] Bookmarks and reading lists
- [ ] Following authors
- [ ] Reading history
- [ ] Notifications center + preferences

## Phase 4 — Author Dashboard
- [x] Author dashboard shell (basic)
- [x] Rich text editor (Tiptap) for create/edit
- [x] Draft save + submit for review
- [x] Author article list with statuses
- [ ] Draft autosave and preview mode
- [ ] Cover image local upload (file storage)
- [ ] Revisions diff/history UI
- [ ] Author analytics
- [ ] Profile settings editor

## Phase 5 — Admin Dashboard
- [x] Admin dashboard shell + RBAC gate
- [x] Editorial review queue (approve/reject/request changes/publish)
- [x] Review history + author notifications on decisions
- [ ] User management
- [ ] Category/tag management UI
- [ ] Reports/moderation tools
- [ ] Platform settings UI
- [ ] Audit log viewer

## Phase 6 — Community Features
- [ ] Likes/bookmarks/comments/replies (real DB actions)
- [ ] Notifications generation for social events
- [ ] Reporting flow
- [ ] Writing challenges pages

## Phase 7 — Multilingual Features
- [ ] Full UI translation coverage (EN/BN)
- [ ] Article translation workflow/linking
- [ ] Language switch on article pages (original/translation)

## Phase 8 — Future-Ready Monetization
- [ ] Earnings dashboard UI (no real payments)
- [ ] Revenue calculation service architecture
- [ ] Provider abstraction placeholders (Stripe Connect later)

## Phase 9 — Testing and Documentation
- [ ] Unit/integration tests for auth, RBAC, workflow, ranking
- [ ] Security hardening pass
- [ ] Performance/SEO pass
- [ ] Backup/restore docs
- [ ] Future self-hosting guide

## Known environment limitation (current workspace)
- Node.js and Docker are not installed in this execution environment, so dependency install/migrations/runtime verification could not be executed here. The code/config was scaffolded to run locally once prerequisites are installed.

## Notes (latest pass)
- Added Explore/Search filters + pagination, article share actions, related-articles section, dynamic sitemap entries, and per-page metadata for key public pages.
- Runtime verification still pending in this environment (Node.js/Docker not installed).
