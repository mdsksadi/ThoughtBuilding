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
- [x] Install dependencies and generate/apply first Prisma migrations in a Node-enabled environment
- [x] Verify app boots locally end-to-end (db + migrate + dev + build + HTTP smoke)
- [x] Add proper email verification + password reset flows (single-use expiring links, SMTP delivery, development console fallback)
- [~] Add stronger RBAC guards/helpers for all server actions and route segments (dashboard/admin gates and mutation ownership checks in place; continued action-level test coverage pending)
- [x] Add audit logging coverage for all admin actions (admin CRUD, user/status/role/report changes, challenge creation, article/translation review, comment moderation, and platform settings)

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
- [x] Reader dashboard shell (basic nav + dashboard sections)
- [x] Bookmarks and reading lists (basic create/add/remove/delete + saved list page)
- [x] Following authors (follow toggle + following list page)
- [x] Reading history (basic signed-in article view tracking + history page)
- [x] Notifications center (basic list/read/read-all) + preferences (basic in-app preference controls)

## Phase 4 — Author Dashboard
- [x] Author dashboard shell (basic)
- [x] Rich text editor (Tiptap) for create/edit
- [x] Draft save + submit for review
- [x] Author article list with statuses
- [x] Draft preview mode + basic autosave (local editor autosave for existing drafts)
- [x] Cover image local upload (file storage to public/uploads)
- [x] Revisions history UI with saved snapshot vs current-draft diff
- [x] Author analytics (basic per-author and per-article views/engagement dashboard)
- [x] Profile settings editor (basic profile + local avatar/cover upload)

## Phase 5 — Admin Dashboard
- [x] Admin dashboard shell + RBAC gate
- [x] Editorial review queue (approve/reject/request changes/publish)
- [x] Review history + author notifications on decisions
- [x] User management (basic status + role assignment UI/actions)
- [x] Category/tag management UI (basic admin CRUD/cleanup)
- [~] Reports/moderation tools (report status UI + comment hide/unhide; expand workflows pending)
- [x] Platform settings UI (site identity + ranking weights with validation/audit logging)
- [x] Audit log viewer (basic recent activity list)

## Phase 6 — Community Features
- [~] Likes/bookmarks/follows/comments/replies (real DB actions). Comment moderation basics added; more moderation/report flows pending
- [~] Notifications generation for some events (follow/like/comment/reply/editorial). Expand coverage pending
- [x] Reporting flow (basic user-facing report dialog for articles/comments)
- [x] Writing challenges pages (public list/detail, admin creation, published-article submissions)

## Phase 7 — Multilingual Features
- [ ] Full UI translation coverage (EN/BN)
- [x] Article translation workflow/linking (author draft/submission + editor decision)
- [x] Language switch on article pages (published translations)

## Phase 8 — Future-Ready Monetization
- [x] Earnings dashboard UI (ledger preview; no real payments)
- [x] Revenue calculation service architecture (pure integer-cent allocation helper)
- [x] Provider abstraction placeholders (disabled provider boundary; Stripe Connect later)

## Phase 9 — Testing and Documentation
- [~] Initial unit coverage for account validation, RBAC helpers, admin-action authorization, editorial-review workflow, and article utilities (ranking integration tests pending)
- [~] Security hardening pass (image signature/path checks and protected layouts added; broader threat-model pass pending)
- [~] Performance/SEO pass (expanded metadata/canonicals, search noindex, challenge sitemap entries, and optimized rich-content image rendering; larger-scale profiling remains)
- [x] Backup/restore docs (Postgres + local uploads scripts and restore guidance)
- [x] Future self-hosting guide (production configuration and operations checklist)

## Verification status
- Node.js, npm, and Docker are available in the current workspace.
- Applied all Prisma migrations, regenerated the Prisma Client, ran typecheck and production build, and smoke-tested key public/auth-gated routes over HTTP.

## Notes (latest pass)
- Added Explore/Search filters + pagination, article share actions, related-articles section, dynamic sitemap entries, and per-page metadata for key public pages.
- Added Phase 3/4 basics: reader dashboard nav, bookmarks, reading lists, following, notifications center, profile settings editor with local image uploads, article like/save/follow actions, and editor preview + local cover upload helper.
- Added article comments/replies (signed-in posting, threaded display, owner/staff soft-delete) with notifications for article author and replied-to user.
- Added basic reading history (signed-in article view tracking + dashboard history page).
- Added admin basics: users (status/roles), categories/tags management, reports status queue, and admin navigation.
- Added reporting flow (article/comment report dialog + server action) and moderation basics (comment hide/unhide, audit log viewer).
- Added notification preferences (schema/migration + settings UI) and editor improvements (basic autosave for existing drafts + revision history list).
- Added author analytics and database-backed writing challenges with public details, submission flow, and admin challenge creation.
- Added admin platform settings for site identity/default locale and ranking weights, with validation and audit logging.
- Added selectable article revision comparisons with line-level content changes and excerpt/title context.
- Added email verification and password reset flows with one-time hashed tokens, expiry, enumeration-safe recovery responses, and local console link delivery.
- Added Vitest coverage for account validation, RBAC helpers, article text/excerpt/slug utilities; fixed edge-trim handling in generated slugs.
- Added article translation workflow: authors can draft and submit translations of published work, reviewers can publish/request changes/reject, and readers can switch between published languages.
- Hardened upload validation with file signature checks, size/folder allowlists, and safe image-reference validation; added dashboard/admin layout role gates and focused tests.
- Added read-only earnings ledger dashboard, pure revenue-share calculation helper, and disabled provider interface; no live payment/payout operations are exposed.
- Added SMTP-backed verification/reset email delivery, retaining a development console fallback and requiring SMTP in production.
- Added PostgreSQL/uploads backup and restore scripts and operator docs for backup/restore and self-hosting; refreshed README status/setup instructions.
- Audited server-action boundaries: preference reads now resolve only the signed-in user's data; staff comment deletion is audited; privileged admin mutations and their audit records are atomic, and SUPER_ADMIN changes are restricted/protected.
- Added server-action authorization regression tests for anonymous/admin-only category mutations and SUPER_ADMIN role assignment restrictions.
- Added editorial-review action tests covering reviewer authorization and atomic publish/review/audit behavior.
- Expanded SEO metadata for homepage, legal pages, and challenge details; excluded parameterized search pages from indexing and added active challenges to the sitemap. Rich-content images now use Next Image and links reject unsafe schemes.
- Added follower notifications when an author publishes, honoring each reader's notification preference; added a schema migration and editorial-workflow regression coverage for notification fan-out.
- Expanded report moderation with optional resolution notes and preference-aware reporter notifications on status changes; added a notification enum migration and admin-action test coverage.
- Localized the full Explore and Search page UI in English and Bengali, including filters, sort labels, result counts, empty states, and pagination.
- Localized sign-in and sign-up pages in English and Bengali, including field labels, account guidance, and user-facing status text.
- Localized author/category discovery and author profile pages, including follow controls, profile stats, article counts, empty states, and pagination.
- Localized dashboard/admin navigation, the reader-author dashboard overview, article status labels, and its submit/delete actions in English and Bengali.
- Verified locally: Prisma migrations, typecheck, production build, and HTTP smoke tests passed.
