import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes = ["", "/explore", "/categories", "/authors", "/challenges", "/about", "/privacy", "/terms", "/cookies"];
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: absoluteUrl(route || "/"),
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [articles, categories, authors, challenges] = await Promise.all([
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true, publishedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 49_000,
      }),
      prisma.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.profile.findMany({ where: { isPublic: true, user: { status: "ACTIVE" } }, select: { username: true, updatedAt: true } }),
      prisma.writingChallenge.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    ]);

    for (const a of articles) {
      entries.push({
        url: absoluteUrl(`/article/${a.slug}`),
        lastModified: a.updatedAt || a.publishedAt || now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const c of categories) {
      entries.push({ url: absoluteUrl(`/category/${c.slug}`), lastModified: c.updatedAt, changeFrequency: "weekly", priority: 0.6 });
    }
    for (const p of authors) {
      entries.push({ url: absoluteUrl(`/author/${p.username}`), lastModified: p.updatedAt, changeFrequency: "weekly", priority: 0.6 });
    }
    for (const challenge of challenges) {
      entries.push({ url: absoluteUrl(`/challenges/${challenge.slug}`), lastModified: challenge.updatedAt, changeFrequency: "weekly", priority: 0.5 });
    }
  } catch {
    // DB may be unavailable during build in some environments; return static routes.
  }

  return entries;
}
