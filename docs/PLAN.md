# Project: ThoughtBuilding
## Master Full-Stack Website Development Prompt

Act as a Senior Full-Stack Software Architect, UI/UX Designer, Database Engineer, DevOps Engineer, and Security Specialist.

Your task is to design and develop a complete, modern, scalable, multilingual writing and publishing community named **ThoughtBuilding**.

The platform should combine the best concepts of:

- Medium — professional publishing and reading experience.
- Substack — independent authors and creator monetization.
- DEV Community — community engagement and discussions.
- Vocal Media — author recognition, rankings, and writing rewards.

However, do not directly clone any of these platforms. Build an original product with its own brand identity, architecture, and user experience.

---

# 1. Brand Identity

**Brand Name:** ThoughtBuilding

**Tagline:** Build Thoughts. Share Ideas.

**Platform Identity:**
A Global Multilingual Writing Community.

The platform should allow people from different countries to publish articles, share knowledge, exchange ideas, build their author profiles, connect with readers, and eventually earn money through their writing.

### Logo and Visual Identity

Create a unique, professional logo featuring.

The logo must work in:
- Website header
- Favicon
- Mobile interface
- Author dashboard
- Social media profiles

### Design Philosophy

- Modern editorial design.
- Minimalist and professional.
- Excellent typography.
- Spacious layouts.
- Beautiful article cards.
- Smooth but subtle animations.
- Responsive design.
- Light and dark themes.
- Accessibility-friendly components.

Avoid excessive gradients, unnecessary animations, overcrowded layouts, and generic AI-generated website aesthetics.

---

# 2. Technology Stack

Use the following technologies:

### Frontend
- Next.js (App Router)
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Lucide Icons
- React Hook Form
- Zod

### Backend
Use Next.js server-side capabilities or a well-structured backend architecture.

### Database
- PostgreSQL
- Prisma ORM

### Authentication
- Auth.js or an appropriate secure authentication solution.
- Email and password authentication.
- Email verification.
- Password reset.
- Secure session management.
- Role-based access control.

### Rich Text Editor
Use Tiptap or another suitable extensible editor.

Editor capabilities:
- Headings
- Paragraphs
- Bold and italic
- Underline
- Blockquotes
- Ordered and unordered lists
- Code blocks
- Links
- Images
- Tables
- Embedded media
- Draft saving
- Preview mode

### Development and Deployment
- Docker
- Docker Compose
- Git
- Environment variables
- Database migrations
- Automated testing

Use stable, mutually compatible package versions.

---

# 3. Local-First Development Requirement

IMPORTANT:

I will initially develop and run this entire platform locally on my own dedicated laptop.

I will purchase and configure the domain and hosting later.

Therefore:

- Do not require a purchased domain.
- Do not require public hosting.
- Do not require Cloudflare configuration.
- Do not require a production server.
- Do not require paid external services to run the core application.
- The application must work using localhost.
- Use local PostgreSQL through Docker Compose.
- Store uploaded images locally during development.
- Use environment variables for configurable services.
- Keep production deployment configuration separate.

Provide:

1. `.env.example`
2. `docker-compose.yml`
3. Dockerfiles where necessary.
4. Database initialization and migration instructions.
5. Seed data.
6. Local development documentation.
7. Production deployment documentation for future use.

The project should be easy to migrate from local development to a self-hosted Linux server.

---

# 4. User Roles and Permissions

Create three primary dashboards.

## A. Reader Dashboard

Readers can:

- Register and log in.
- Create a reader profile.
- Add profile pictures.
- Follow authors.
- Like articles.
- Comment on articles.
- Reply to comments.
- Bookmark articles.
- Create reading lists.
- View reading history.
- Share articles.
- Report inappropriate content.
- Manage notification preferences.
- Change language preferences.
- Manage their account.

## B. Author Dashboard

Every registered user should be able to become an author.

An author profile should include:

- Display name or pen name.
- Username.
- Profile picture.
- Cover image.
- Biography.
- Profession or designation.
- Country.
- Website or social links.
- Joined date.
- Published article count.
- Followers.
- Total likes.
- Total comments.
- Author ranking.
- Achievement badges.

Author dashboard sections:

1. Overview
2. My Articles
3. Create New Article
4. Drafts
5. Pending Approval
6. Published Articles
7. Rejected Articles
8. Comments
9. Followers
10. Analytics
11. Earnings (future-ready)
12. Profile Settings

Authors should be able to:

- Create articles.
- Edit drafts.
- Submit articles for approval.
- Preview articles before submission.
- See editorial feedback.
- Edit rejected articles and resubmit.
- Manage published content according to platform policies.
- View article analytics.

Authors must not be able to publish directly without approval during the initial platform version.

## C. Admin Dashboard

Create a comprehensive administrative dashboard.

Admin capabilities:

### User Management
- View all users.
- Search and filter users.
- Suspend or deactivate accounts.
- Manage author permissions.
- View user activity.

### Article Management
- View all articles.
- Approve articles.
- Reject articles.
- Request modifications.
- Edit or remove inappropriate content.
- Feature articles on the homepage.
- Manage article categories and tags.

### Community Management
- Manage comments.
- Review user reports.
- Moderate inappropriate content.
- Manage blocked words and spam.
- Handle abuse reports.

### Ranking Management
- Monitor author rankings.
- Detect suspicious engagement.
- Configure ranking weights.
- Manage achievement badges.

### Platform Management
- Dashboard analytics.
- Total readers.
- Total authors.
- Published articles.
- Pending approvals.
- Most popular articles.
- Most popular authors.
- Registration statistics.
- Platform settings.

Create appropriate permissions for Super Admin, Admin, and Moderator.

---

# 5. Homepage

Design a professional editorial-style homepage.

Suggested navigation:

- Home
- Explore
- Categories
- Authors
- Challenges
- About
- Write

Homepage sections:

1. Hero section.
2. Trending Articles.
3. Editor's Choice.
4. Latest Articles.
5. Popular Authors.
6. Explore Categories.
7. Top Authors of the Month.
8. Writing Challenges.
9. Newsletter Subscription.
10. Footer.

Hero headline:

"Discover Ideas. Share Knowledge. Inspire the World."

Hero description:

"Join a global community of thinkers, writers, and creators. Share your ideas, explore different perspectives, and build something meaningful together."

Provide clear buttons:

- Explore Articles
- Start Writing

Homepage should feel like a modern editorial publishing platform, not a traditional newspaper.

---

# 6. Article Publishing System

This is one of the most important modules.

Each article should support:

- Title
- Subtitle
- Cover image
- Rich text content
- Author information
- Category
- Multiple tags
- Language
- Publication date
- Last updated date
- Reading time
- Like count
- Comment count
- View count
- Bookmark count
- SEO metadata

### Article Workflow

Use this workflow:

Draft → Submitted → Under Review → Approved → Published

Other possible statuses:

- Rejected
- Revision Requested
- Archived

Only authorized admins or moderators can approve articles.

Maintain an editorial review history.

Provide clear feedback to authors when their articles are rejected or require changes.

---

# 7. Multilingual Publishing System

Multilingual functionality is a core feature.

Initially support:

1. English
2. Bengali

Design the architecture so additional languages can be added later.

### Reader Language Features

Provide a language selector:

- English
- বাংলা

Readers should be able to switch the interface language.

For articles, provide a language switcher when an approved translation exists.

Example:

An author publishes an article in Bengali and later adds an English version.

The reader can switch between:

বাংলা | English

Both versions should be connected as translations of the same original article.

Important:
- Do not automatically replace original content.
- Preserve author-approved translations.
- Clearly indicate the original language.
- Support Bengali Unicode correctly.
- Use Noto Sans Bengali or another suitable Bengali font.

Allow authors to write:

- English articles.
- Bengali articles.
- Mixed Bengali-English articles.

The language of an article should be selected during publishing.

---

# 8. Author Ranking and Reputation System

Create a transparent author ranking system.

Every author should have a reputation score.

Possible ranking factors:

- Number of approved published articles.
- Genuine likes.
- Genuine comments.
- Reader engagement.
- Article views with anti-bot protection.
- Reader followers.
- Article quality.
- Editorial recognition.
- Community guideline compliance.

Do not calculate ranking using only article quantity.

Use a configurable weighted scoring system.

Example initial weights:

- Article quality and editorial score: 30%
- Genuine reader engagement: 30%
- Followers and readership: 15%
- Publishing consistency: 15%
- Community participation: 10%

These weights must be configurable by admins.

### Ranking Display

Show author levels:

- Level 1
- Level 2
- Level 3
- Level 4
- Level 5

Also provide:

- Global Leaderboard.
- Monthly Leaderboard.
- Country Leaderboard.
- Category Leaderboard.

Prevent fake likes, spam comments, bot views, and artificial ranking manipulation.

Ranking should be periodically recalculated.

Do not permanently reward authors simply for having more old articles.

---

# 9. Social Sharing

Every published article should support social sharing.

Include:

- Facebook
- X (Twitter)
- LinkedIn
- WhatsApp
- Telegram
- Email
- Copy Link

Also support the native Web Share API where available.

Use proper Open Graph and Twitter/X metadata.

Each article should have a unique, shareable URL.

---

# 10. Community Features

Build a proper writing community.

Features:

- Follow authors.
- Like articles.
- Comment and reply.
- Bookmark articles.
- Reading lists.
- Notifications.
- Author discussions.
- Featured authors.
- Popular topics.
- Related articles.
- User reporting.
- Content moderation.

Notifications should support:

- New follower.
- New comment.
- Comment reply.
- Article approval.
- Article rejection.
- Article milestone.
- Important platform announcements.

---

# 11. Categories and Tags

Create an expandable category system.

Initial categories:

1. Technology
2. Science & Research
3. Education
4. Business & Finance
5. Lifestyle
6. Travel & Culture
7. Health & Wellness
8. Stories & Literature
9. Opinion & Society
10. Personal Development

Admins should be able to create, edit, disable, and manage categories.

Support multiple tags per article.

---

# 12. Search and Discovery

Build a powerful discovery system.

Readers should be able to search by:

- Article title.
- Article content.
- Author name.
- Username.
- Category.
- Tags.
- Language.

Create discovery sections:

- Trending.
- Most Read.
- Most Liked.
- Recently Published.
- Editor's Choice.
- Recommended Articles.
- Popular Authors.

Use pagination or efficient infinite scrolling.

Do not load all articles at once.

---

# 13. Future Monetization Architecture

IMPORTANT:

The first version should focus on community growth and publishing.

However, design the database and application architecture to support future monetization without major restructuring.

Potential revenue models:

### Platform Revenue
- Display advertisements.
- Sponsored articles.
- Premium memberships.
- Affiliate partnerships.
- Business partnerships.

### Author Revenue
- Paid subscriptions.
- Reader tips.
- Paid articles.
- Advertising revenue sharing.

Future monetization requirements:

- Author earnings dashboard.
- Transaction history.
- Available balance.
- Pending balance.
- Monthly payouts.
- Revenue sharing configuration.
- Refund management.
- Payment provider integration.

Potential future payment integration: Stripe Connect.

Do not implement real payments or payouts in the initial version.

Do not store sensitive payment information directly in the database.

---

# 14. Writing Challenges and Achievements

Create an optional writing challenge system.

Examples:

- Article of the Month.
- Best Technology Article.
- Best Bengali Article.
- Best Research Article.
- New Author of the Month.

Allow admins to create challenges.

Authors can submit eligible articles.

Readers can discover featured challenge entries.

Create achievement badges such as:

- New Writer
- Consistent Writer
- Community Favorite
- Top Author
- Featured Author

Do not allow achievements to be manipulated through fake engagement.

---

# 15. Database Design

Design a normalized PostgreSQL database.

Include appropriate models for:

- User
- Profile
- Role
- Permission
- Article
- ArticleTranslation
- ArticleRevision
- Category
- Tag
- ArticleTag
- Comment
- Like
- Bookmark
- ReadingList
- Follow
- Notification
- AuthorScore
- AuthorAchievement
- Report
- EditorialReview
- WritingChallenge
- ChallengeSubmission
- MonetizationAccount
- Transaction
- PlatformSettings

Use appropriate:
- Primary keys.
- Foreign keys.
- Unique constraints.
- Indexes.
- Timestamps.
- Database transactions.
- Referential integrity.

Avoid storing derived counters without a reliable synchronization strategy.

Document the database relationships.

---

# 16. Security and Privacy

Security is mandatory.

Implement:

- Secure password hashing.
- Input validation.
- Server-side authorization.
- Role-based access control.
- CSRF protection where applicable.
- XSS prevention.
- SQL injection protection.
- Rate limiting.
- Secure file upload validation.
- File type and size restrictions.
- Safe rich-text rendering.
- Spam prevention.
- Audit logging for administrative actions.
- Secure environment variables.

Protect private user information.

Public author profiles should expose only information intentionally made public.

Provide account deletion and privacy controls.

Plan for GDPR compliance because the platform will initially be operated from Germany.

Include appropriate privacy, cookie, terms of service, and legal-information pages.

---

# 17. SEO and Performance

Implement:

- Server-side rendering where appropriate.
- Metadata for every article.
- Canonical URLs.
- Sitemap.xml.
- Robots.txt.
- Open Graph metadata.
- Structured data for articles and authors.
- Optimized images.
- Lazy loading.
- Efficient database queries.
- Pagination.
- Caching where appropriate.

Support SEO-friendly article URLs.

Example:

/article/how-technology-is-changing-the-world

/author/sadi

/category/technology

---

# 18. UI/UX Requirements

Use shadcn/ui consistently.

Create reusable components.

Examples:

- Header
- Footer
- Sidebar
- ArticleCard
- AuthorCard
- TrendingArticleCard
- CategoryCard
- AuthorBadge
- RankingBadge
- LanguageSwitcher
- ShareButtons
- CommentSection
- RichTextEditor
- NotificationPanel
- DataTable
- DashboardStats
- ConfirmationDialog
- EmptyState
- LoadingSkeleton

Use proper loading, error, and empty states.

Create fully responsive layouts for:

- Desktop
- Laptop
- Tablet
- Mobile

Create separate visual experiences for the public website and dashboards while maintaining a consistent brand identity.

---

# 19. Testing and Quality Assurance

Implement:

- Unit tests.
- Integration tests.
- Authentication tests.
- Role and permission tests.
- Article workflow tests.
- Language switching tests.
- File upload tests.
- Ranking calculation tests.
- API validation tests.

Important user journeys to test:

1. A new user registers.
2. The user completes an author profile.
3. The author creates an article.
4. The author submits the article.
5. An admin reviews and approves it.
6. The article becomes publicly visible.
7. Readers like, comment, bookmark, and share it.
8. The author's statistics and ranking update correctly.

Do not claim a feature is complete until it has been tested.

---

# 20. Development Workflow and Deliverables

Work incrementally.

Do not generate the entire application in one unstructured code dump.

### Phase 1 — Architecture and Foundation
- Project structure.
- Next.js setup.
- TypeScript configuration.
- Tailwind and shadcn/ui.
- PostgreSQL.
- Prisma.
- Docker Compose.
- Authentication foundation.

### Phase 2 — Public Website
- Homepage.
- Article listing.
- Article detail page.
- Category pages.
- Author profiles.
- Search and discovery.

### Phase 3 — Reader Dashboard
- Bookmarks.
- Reading lists.
- Following.
- Reading history.
- Notifications.

### Phase 4 — Author Dashboard
- Article editor.
- Draft management.
- Article submission.
- Author analytics.
- Profile management.

### Phase 5 — Admin Dashboard
- User management.
- Editorial approval.
- Moderation.
- Categories and tags.
- Ranking management.
- Platform analytics.

### Phase 6 — Community Features
- Likes.
- Comments.
- Replies.
- Notifications.
- Social sharing.
- Writing challenges.

### Phase 7 — Multilingual Features
- English interface.
- Bengali interface.
- Article translations.
- Language switching.

### Phase 8 — Future-Ready Monetization
- Database preparation.
- Earnings data model.
- Revenue calculation architecture.
- Payment integration placeholders.

### Phase 9 — Testing and Documentation
- Automated tests.
- Security review.
- Performance review.
- Local installation guide.
- Backup and restore guide.
- Future self-hosting guide.

---

# 21. Important Instructions for the AI Developer

1. First analyze the requirements and propose a detailed system architecture.
2. Present the project folder structure before implementation.
3. Create a database relationship diagram.
4. Explain major technical decisions.
5. Implement features incrementally.
6. Keep frontend, backend, database, and business logic well organized.
7. Avoid unnecessary dependencies.
8. Never use mock data as a substitute for real functionality in completed features.
9. Use seed data only for demonstration and development.
10. Never expose secrets or credentials.
11. Keep the application runnable locally throughout development.
12. Run tests after implementing each major module.
13. Maintain a README with setup and development instructions.
14. Maintain a TODO file documenting incomplete features.
15. Do not silently skip requirements.
16. Ask questions only when a genuinely important architectural decision cannot be made safely.
17. Do not purchase or configure any domain or hosting.
18. Do not deploy the website to the public internet.

## Final Goal

Deliver a complete, locally runnable, professional, secure, multilingual publishing and writing community.

The final product should feel like an independent international platform rather than a personal blog or a traditional newspaper.

The platform must be architected so that it can eventually support thousands of authors and readers, international users, monetization, and self-hosted production deployment.

**Build ThoughtBuilding as a long-term product, not just a website prototype.**