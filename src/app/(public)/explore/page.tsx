import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Explore</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Discover thoughtful writing</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">Browse the latest published articles from the ThoughtBuilding community.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group">
            <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="aspect-[16/9] bg-gradient-to-br from-primary/10 via-muted to-accent" />
              <CardHeader>
                <div className="mb-2 flex items-center gap-2">
                  {article.category && <Badge variant="secondary">{article.category.name}</Badge>}
                  <span className="text-xs text-muted-foreground">{article.language === "BN" ? "বাংলা" : "English"}</span>
                </div>
                <CardTitle className="font-serif text-2xl leading-snug group-hover:text-primary">{article.title}</CardTitle>
                <CardDescription className="line-clamp-2">{article.subtitle || article.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{article.author.profile?.displayName || article.author.name}</span>
                <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
        {articles.length === 0 && (
          <Card className="border-dashed md:col-span-2 lg:col-span-3">
            <CardContent className="p-10 text-center text-muted-foreground">No published articles yet. Seed the database or publish the first article.</CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
