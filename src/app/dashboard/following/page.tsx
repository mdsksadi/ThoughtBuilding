import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function FollowingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/following");

  const follows = await prisma.follow.findMany({
    where: { followerId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { following: { include: { profile: true, authorScore: true } } },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Following</h1>
        <p className="mt-3 text-muted-foreground">Authors you follow on ThoughtBuilding.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Authors</CardTitle>
          <CardDescription>{follows.length} following</CardDescription>
        </CardHeader>
        <CardContent className="space-y-0">
          {follows.map((f) => {
            const p = f.following.profile;
            const name = p?.displayName || f.following.name || "Author";
            const username = p?.username;
            return (
              <div key={f.id} className="flex items-center justify-between gap-4 border-t border-border/70 py-5 first:border-t-0">
                <div className="min-w-0">
                  <p className="font-medium">{name}</p>
                  <p className="text-sm text-muted-foreground">@{username || "user"} {p?.profession ? `· ${p.profession}` : ""}</p>
                </div>
                {username ? <Button variant="outline" size="sm" asChild><Link href={`/author/${username}`}>View profile</Link></Button> : null}
              </div>
            );
          })}
          {follows.length === 0 && <p className="py-6 text-sm text-muted-foreground">You’re not following anyone yet.</p>}
        </CardContent>
      </Card>
    </main>
  );
}
