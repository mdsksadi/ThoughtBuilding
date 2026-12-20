import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 20,
    include: { author: { include: { profile: true } }, category: true },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Explore</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">Discover thoughtful writing</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Essays, ideas, and stories from the ThoughtBuilding community.</p>
      </div>
      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {articles.map((article, idx) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
            <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>{article.category?.name || "Article"}</span>
              <span>{String(idx + 1).padStart(2, "0")}</span>
            </div>
            <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] group-hover:text-primary transition-colors">{article.title}</h2>
            <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
            <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="text-foreground/80">{article.author.profile?.displayName || article.author.name}</span>
              <span className="h-3 w-px bg-border" />
              <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
            </div>
          </Link>
        ))}
        {articles.length === 0 && (
          <div className="border border-dashed border-border px-6 py-14 text-center text-muted-foreground md:col-span-2 xl:col-span-3">
            No published articles yet. Seed the database or publish the first article.
          </div>
        )}
      </div>
    </main>
  );
}
