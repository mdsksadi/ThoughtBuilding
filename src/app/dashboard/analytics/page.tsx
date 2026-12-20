import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/analytics");

  const [articles, viewGroups, published, likes, comments, bookmarks, followers, score] = await Promise.all([
    prisma.article.findMany({
      where: { authorId: session.user.id }, orderBy: { updatedAt: "desc" }, take: 50,
      select: { id: true, title: true, slug: true, status: true, publishedAt: true,
        _count: { select: { likes: true, comments: true, bookmarks: true } } },
    }),
    prisma.articleView.groupBy({ by: ["articleId"], where: { article: { authorId: session.user.id } }, _count: { _all: true } }),
    prisma.article.count({ where: { authorId: session.user.id, status: "PUBLISHED" } }),
    prisma.like.count({ where: { article: { authorId: session.user.id } } }),
    prisma.comment.count({ where: { article: { authorId: session.user.id }, isHidden: false, isDeleted: false } }),
    prisma.bookmark.count({ where: { article: { authorId: session.user.id } } }),
    prisma.follow.count({ where: { followingId: session.user.id } }),
    prisma.authorScore.findUnique({ where: { userId: session.user.id } }),
  ]);
  const views = new Map(viewGroups.map((item) => [item.articleId, item._count._all]));
  const totalViews = viewGroups.reduce((total, item) => total + item._count._all, 0);
  const cards = [["Published", published], ["Views", totalViews], ["Likes", likes], ["Comments", comments], ["Bookmarks", bookmarks], ["Followers", followers]] as const;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8"><p className="text-sm font-medium text-primary">Dashboard</p><h1 className="mt-2 font-serif text-4xl font-semibold">Author analytics</h1><p className="mt-3 text-muted-foreground">Engagement and readership for your articles.</p></header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></CardContent></Card>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card><CardHeader><CardTitle>Author score</CardTitle><CardDescription>Current platform ranking signals</CardDescription></CardHeader><CardContent className="space-y-3 text-sm">
          <p>Total score <strong className="float-right">{score?.totalScore ?? 0}</strong></p><p>Level <strong className="float-right">{score?.level ?? 1}</strong></p><p>Global rank <strong className="float-right">{score?.rankGlobal ?? "—"}</strong></p>
          <div className="border-t pt-3 text-muted-foreground">Editorial {score?.editorialScore ?? 0} · Engagement {score?.engagementScore ?? 0} · Readership {score?.readershipScore ?? 0}</div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Article performance</CardTitle><CardDescription>Latest 50 articles</CardDescription></CardHeader><CardContent className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-2 pr-3">Article</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Published</th><th className="py-2 pr-3">Views</th><th className="py-2 pr-3">Likes</th><th className="py-2 pr-3">Comments</th><th className="py-2 pr-3">Saves</th></tr></thead><tbody>
          {articles.map((article) => <tr key={article.id} className="border-t"><td className="py-3 pr-3"><Link className="font-medium hover:text-primary" href={article.status === "PUBLISHED" ? `/article/${article.slug}` : `/dashboard/articles/${article.id}/edit`}>{article.title}</Link></td><td className="py-3 pr-3"><Badge variant="outline">{article.status.replace(/_/g, " ")}</Badge></td><td className="py-3 pr-3 text-muted-foreground">{article.publishedAt ? formatDate(article.publishedAt) : "—"}</td><td className="py-3 pr-3">{views.get(article.id) ?? 0}</td><td className="py-3 pr-3">{article._count.likes}</td><td className="py-3 pr-3">{article._count.comments}</td><td className="py-3 pr-3">{article._count.bookmarks}</td></tr>)}
        </tbody></table>{articles.length === 0 && <p className="py-6 text-sm text-muted-foreground">No articles yet.</p>}</CardContent></Card>
      </div>
    </main>
  );
}
