import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ReadingHistoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/history");

  const views = await prisma.articleView.findMany({
    where: { userId: session.user.id, article: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { article: { include: { author: { include: { profile: true } }, category: true } } },
  }).catch(() => []);

  const seen = new Set<string>();
  const unique = views.filter((v) => {
    if (seen.has(v.articleId)) return false;
    seen.add(v.articleId);
    return true;
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Reading history</h1>
        <p className="mt-3 text-muted-foreground">Recently viewed published articles (signed-in view tracking).</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recently viewed</CardTitle>
          <CardDescription>{unique.length} article(s)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-0">
          {unique.map((v) => (
            <Link key={v.id} href={`/article/${v.article.slug}`} className="block border-t border-border/70 py-5 first:border-t-0">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{v.article.category?.name || "Article"}</p>
              <p className="mt-2 font-serif text-2xl font-semibold tracking-[-0.01em]">{v.article.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{v.article.author.profile?.displayName || v.article.author.name} · Viewed {formatDate(v.createdAt)}</p>
            </Link>
          ))}
          {unique.length === 0 && <p className="py-6 text-sm text-muted-foreground">No reading history yet. Open a published article while signed in.</p>}
        </CardContent>
      </Card>
    </main>
  );
}
