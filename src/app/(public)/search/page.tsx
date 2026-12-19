import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { searchParams: { q?: string } };

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = searchParams;
  const query = q.trim();
  const articles = query
    ? await prisma.article.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { subtitle: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
            { contentText: { contains: query, mode: "insensitive" } },
            { author: { name: { contains: query, mode: "insensitive" } } },
            { author: { profile: { displayName: { contains: query, mode: "insensitive" } } } },
            { author: { profile: { username: { contains: query, mode: "insensitive" } } } },
          ],
        },
        include: { author: { include: { profile: true } }, category: true },
        orderBy: { publishedAt: "desc" },
        take: 30,
      }).catch(() => [])
    : [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-primary">Search</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Find articles and authors</h1>
      <form className="mt-6 flex gap-3" action="/search">
        <Input name="q" defaultValue={query} placeholder="Search articles, authors, topics..." className="max-w-xl" />
        <Button type="submit">Search</Button>
      </form>

      <div className="mt-8 space-y-4">
        {query && <p className="text-sm text-muted-foreground">{articles.length} result(s) for "{query}"</p>}
        {articles.map((article) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="block">
            <Card className="transition-colors hover:border-primary/30">
              <CardHeader>
                <p className="text-xs text-muted-foreground">{article.category?.name || "Article"}</p>
                <CardTitle className="font-serif text-2xl">{article.title}</CardTitle>
                <CardDescription className="line-clamp-2">{article.subtitle || article.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {article.author.profile?.displayName || article.author.name} · {article.publishedAt ? formatDate(article.publishedAt) : ""}
              </CardContent>
            </Card>
          </Link>
        ))}
        {query && articles.length === 0 && <p className="text-muted-foreground">No results found.</p>}
      </div>
    </main>
  );
}
