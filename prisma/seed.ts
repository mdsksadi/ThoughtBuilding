import { PrismaClient, ArticleLanguage, ArticleStatus, RoleName } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ThoughtBuilding...");

  // Roles
  const roleNames: RoleName[] = ["READER", "AUTHOR", "MODERATOR", "ADMIN", "SUPER_ADMIN"];
  for (const name of roleNames) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role` },
    });
  }

  // Permissions (baseline)
  const permissions = [
    "user.read",
    "user.manage",
    "article.create",
    "article.edit.own",
    "article.review",
    "article.publish",
    "comment.moderate",
    "report.manage",
    "category.manage",
    "settings.manage",
    "ranking.manage",
    "challenge.manage",
  ];
  for (const key of permissions) {
    await prisma.permission.upsert({ where: { key }, update: {}, create: { key } });
  }

  const allRoles = await prisma.role.findMany();
  const allPerms = await prisma.permission.findMany();
  const byRole = Object.fromEntries(allRoles.map((r) => [r.name, r]));
  const perm = (k: string) => allPerms.find((p) => p.key === k)!;

  const rolePerms: Record<RoleName, string[]> = {
    READER: [],
    AUTHOR: ["article.create", "article.edit.own"],
    MODERATOR: ["user.read", "article.review", "article.publish", "comment.moderate", "report.manage"],
    ADMIN: [
      "user.read",
      "user.manage",
      "article.review",
      "article.publish",
      "comment.moderate",
      "report.manage",
      "category.manage",
      "settings.manage",
      "ranking.manage",
      "challenge.manage",
    ],
    SUPER_ADMIN: permissions,
  };

  for (const [roleName, keys] of Object.entries(rolePerms) as [RoleName, string[]][]) {
    for (const key of keys) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: byRole[roleName].id, permissionId: perm(key).id } },
        update: {},
        create: { roleId: byRole[roleName].id, permissionId: perm(key).id },
      });
    }
  }

  // Categories
  const categories = [
    { name: "Technology", slug: "technology", description: "Software, AI, and the digital world." },
    { name: "Science & Research", slug: "science-research", description: "Discoveries, methods, and evidence." },
    { name: "Education", slug: "education", description: "Learning, teaching, and ideas that grow minds." },
    { name: "Business & Finance", slug: "business-finance", description: "Markets, work, and building value." },
    { name: "Lifestyle", slug: "lifestyle", description: "Life, habits, and everyday inspiration." },
    { name: "Travel & Culture", slug: "travel-culture", description: "Places, people, and perspectives." },
    { name: "Health & Wellness", slug: "health-wellness", description: "Wellbeing for body and mind." },
    { name: "Stories & Literature", slug: "stories-literature", description: "Fiction, essays, and craft." },
    { name: "Opinion & Society", slug: "opinion-society", description: "Ideas that shape how we live together." },
    { name: "Personal Development", slug: "personal-development", description: "Growth, reflection, and practice." },
  ];

  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { ...c, sortOrder: i, isActive: true },
      create: { ...c, sortOrder: i, isActive: true },
    });
  }

  // Achievements
  const achievements = [
    { key: "new_writer", name: "New Writer", description: "Published your first article." },
    { key: "consistent_writer", name: "Consistent Writer", description: "Published consistently over time." },
    { key: "community_favorite", name: "Community Favorite", description: "Earned strong reader engagement." },
    { key: "top_author", name: "Top Author", description: "Reached top leaderboard positions." },
    { key: "featured_author", name: "Featured Author", description: "Featured by editors." },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, update: a, create: a });
  }

  // Platform settings (ranking weights etc.)
  const settings = [
    { key: "ranking.weights", value: { editorial: 0.3, engagement: 0.3, readership: 0.15, consistency: 0.15, community: 0.1 } },
    { key: "site.general", value: { defaultLocale: "en", supportedLocales: ["en", "bn"] } },
  ];
  for (const s of settings) {
    await prisma.platformSettings.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value },
    });
  }

  // Admin user
  const adminEmail = "admin@thoughtbuilding.local";
  const adminPassword = "Admin12345!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "ThoughtBuilding Admin", emailVerified: new Date(), status: "ACTIVE" },
    create: {
      name: "ThoughtBuilding Admin",
      email: adminEmail,
      passwordHash,
      emailVerified: new Date(),
      status: "ACTIVE",
      profile: {
        create: {
          username: "admin",
          displayName: "ThoughtBuilding Admin",
          bio: "Platform administrator account for local development.",
          isPublic: false,
        },
      },
    },
  });

  for (const roleName of ["ADMIN", "SUPER_ADMIN", "AUTHOR", "READER"] as RoleName[]) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: byRole[roleName].id } },
      update: {},
      create: { userId: admin.id, roleId: byRole[roleName].id },
    });
  }

  // Demo author
  const authorEmail = "author@thoughtbuilding.local";
  const author = await prisma.user.upsert({
    where: { email: authorEmail },
    update: { name: "Demo Author", emailVerified: new Date(), status: "ACTIVE" },
    create: {
      name: "Demo Author",
      email: authorEmail,
      passwordHash: await bcrypt.hash("Author12345!", 12),
      emailVerified: new Date(),
      status: "ACTIVE",
      profile: {
        create: {
          username: "demo-author",
          displayName: "Demo Author",
          penName: "Demo Author",
          bio: "A demo author profile for local development.",
          profession: "Writer",
          country: "Bangladesh",
          isPublic: true,
        },
      },
    },
  });
  for (const roleName of ["AUTHOR", "READER"] as RoleName[]) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: author.id, roleId: byRole[roleName].id } },
      update: {},
      create: { userId: author.id, roleId: byRole[roleName].id },
    });
  }

  const tech = await prisma.category.findUnique({ where: { slug: "technology" } });
  const tags = ["nextjs", "community", "writing"];
  const tagRecords = [];
  for (const t of tags) {
    tagRecords.push(await prisma.tag.upsert({ where: { slug: t }, update: { name: t }, create: { name: t, slug: t } }));
  }

  const content = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Welcome to ThoughtBuilding" }] },
      { type: "paragraph", content: [{ type: "text", text: "This is a seeded demo article. It shows the editorial publishing experience and the local-first setup." }] },
      { type: "paragraph", content: [{ type: "text", text: "You can sign in as the demo admin or author, create drafts, submit for review, and publish from the admin dashboard." }] },
    ],
  };

  const demoArticle = await prisma.article.upsert({
    where: { slug: "welcome-to-thoughtbuilding" },
    update: {},
    create: {
      authorId: author.id,
      categoryId: tech?.id,
      title: "Welcome to ThoughtBuilding",
      slug: "welcome-to-thoughtbuilding",
      subtitle: "A local-first foundation for a global writing community.",
      excerpt: "A seeded demo article showing the ThoughtBuilding publishing flow.",
      content,
      contentText: "Welcome to ThoughtBuilding. This is a seeded demo article.",
      language: ArticleLanguage.EN,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date(),
      approvedAt: new Date(),
      readingTimeMin: 2,
      seoTitle: "Welcome to ThoughtBuilding",
      seoDescription: "A seeded demo article showing the ThoughtBuilding publishing flow.",
      tags: { create: tagRecords.map((t) => ({ tagId: t.id })) },
    },
  });

  await prisma.authorScore.upsert({
    where: { userId: author.id },
    update: { totalScore: 10, editorialScore: 5, engagementScore: 2, readershipScore: 1, consistencyScore: 1, communityScore: 1, level: 1 },
    create: { userId: author.id, totalScore: 10, editorialScore: 5, engagementScore: 2, readershipScore: 1, consistencyScore: 1, communityScore: 1, level: 1 },
  });

  console.log("Seed complete.");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log("Author login: author@thoughtbuilding.local / Author12345!");
  console.log(`Demo article: ${demoArticle.slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
