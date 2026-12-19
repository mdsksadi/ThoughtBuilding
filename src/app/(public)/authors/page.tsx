import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AuthorsPage() {
  const authors = await prisma.user.findMany({
    where: { status: "ACTIVE", profile: { isPublic: true } },
    include: { profile: true, authorScore: true, _count: { select: { articles: true, followers: true } } },
    orderBy: [{ authorScore: { totalScore: "desc" } }, { createdAt: "desc" }],
    take: 24,
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Authors</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Meet the community</h1>
        <p className="mt-3 text-muted-foreground">Writers building thoughtful ideas on ThoughtBuilding.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {authors.map((u) => (
          <Link key={u.id} href={`/author/${u.profile?.username || u.id}`}>
            <Card className="h-full transition-colors hover:border-primary/30">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 font-serif font-semibold text-primary">
                    {(u.profile?.displayName || u.name || "A").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{u.profile?.displayName || u.name}</p>
                    <p className="truncate text-sm text-muted-foreground">@{u.profile?.username}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{u.profile?.bio || "Writer on ThoughtBuilding."}</p>
                <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
                  <span>{u._count.articles} articles</span>
                  <span>{u._count.followers} followers</span>
                  <span>Level {u.authorScore?.level ?? 1}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
