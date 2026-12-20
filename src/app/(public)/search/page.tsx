import Link from "next/link";
import { prisma } from "@/lib/prisma";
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
    <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Search</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em]">Find ideas worth reading</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Search articles, authors, and topics across ThoughtBuilding.</p>
        <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="/search">
          <Input name="q" defaultValue={query} placeholder="Search articles, authors, topics..." className="max-w-2xl" />
          <Button type="submit" className="sm:px-8">Search</Button>
        </form>
      </div>

      <div className="mt-10">
        {query && <p className="mb-6 text-sm text-muted-foreground">{articles.length} result(s) for “{query}”</p>}
        <div className="space-y-0">
          {articles.map((article) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group block border-t border-border/70 py-7">
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{article.category?.name || "Article"}</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em] group-hover:text-primary transition-colors">{article.title}</h2>
              <p className="mt-3 max-w-3xl line-clamp-2 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                {article.author.profile?.displayName || article.author.name} · {article.publishedAt ? formatDate(article.publishedAt) : ""}
              </p>
            </Link>
          ))}
        </div>
        {query && articles.length === 0 && <p className="border-t border-border/70 py-8 text-muted-foreground">No results found.</p>}
      </div>
    </main>
  );
}
