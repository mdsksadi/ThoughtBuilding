import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: { username: string } };

export default async function AuthorProfilePage({ params }: Props) {
  const { username } = params;
  const user = await prisma.user.findFirst({
    where: { profile: { username }, status: "ACTIVE" },
    include: {
      profile: true,
      authorScore: true,
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { category: true },
      },
      _count: { select: { followers: true, following: true, articles: true } },
    },
  }).catch(() => null);

  if (!user || !user.profile || !user.profile.isPublic) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="rounded-2xl border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 font-serif text-2xl font-semibold text-primary">
            {(user.profile.displayName || user.name || "A").slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl font-semibold tracking-tight">{user.profile.displayName || user.name}</h1>
              <Badge variant="secondary">Level {user.authorScore?.level ?? 1}</Badge>
            </div>
            <p className="mt-1 text-muted-foreground">@{user.profile.username}{user.profile.profession ? ` · ${user.profile.profession}` : ""}</p>
            {user.profile.bio && <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">{user.profile.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span><strong className="text-foreground">{user._count.articles}</strong> articles</span>
              <span><strong className="text-foreground">{user._count.followers}</strong> followers</span>
              <span><strong className="text-foreground">{user._count.following}</strong> following</span>
              {user.profile.country && <span>{user.profile.country}</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-semibold tracking-tight">Published articles</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {user.articles.map((article) => (
            <Link key={article.id} href={`/article/${article.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  {article.category && <p className="text-xs font-medium text-primary">{article.category.name}</p>}
                  <CardTitle className="font-serif text-xl leading-snug">{article.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{article.subtitle || article.excerpt}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {article.publishedAt ? formatDate(article.publishedAt) : ""}
                </CardContent>
              </Card>
            </Link>
          ))}
          {user.articles.length === 0 && <p className="text-muted-foreground">No published articles yet.</p>}
        </div>
      </section>
    </main>
  );
}
