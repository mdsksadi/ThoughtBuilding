import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/bookmarks");

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { article: { include: { author: { include: { profile: true } }, category: true } } },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Dashboard</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Bookmarks</h1>
          <p className="mt-3 text-muted-foreground">Articles you saved to read later.</p>
        </div>
        <Button variant="outline" asChild><Link href="/explore">Explore articles</Link></Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Saved articles</CardTitle>
          <CardDescription>{bookmarks.length} saved</CardDescription>
        </CardHeader>
        <CardContent className="space-y-0">
          {bookmarks.map((b) => (
            <Link key={b.id} href={`/article/${b.article.slug}`} className="block border-t border-border/70 py-5 first:border-t-0">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{b.article.category?.name || "Article"}</p>
              <p className="mt-2 font-serif text-2xl font-semibold tracking-[-0.01em]">{b.article.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{b.article.author.profile?.displayName || b.article.author.name} · Saved {formatDate(b.createdAt)}</p>
            </Link>
          ))}
          {bookmarks.length === 0 && <p className="py-6 text-sm text-muted-foreground">No bookmarks yet. Open an article and click “Save”.</p>}
        </CardContent>
      </Card>
    </main>
  );
}
