import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChallengeCreateForm } from "@/components/admin/challenge-create-form";

export const dynamic = "force-dynamic";

export default async function AdminChallengesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/challenges");
  if (!canAdmin(session.user.roles)) redirect("/dashboard");
  const challenges = await prisma.writingChallenge.findMany({ orderBy: { startDate: "desc" }, include: { _count: { select: { submissions: true } } } });

  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <header className="mb-8"><p className="text-sm font-medium text-primary">Admin</p><h1 className="mt-2 font-serif text-4xl font-semibold">Writing challenges</h1><p className="mt-3 text-muted-foreground">Create and review community writing prompts.</p></header>
    <Card className="mb-6"><CardHeader><CardTitle>Create challenge</CardTitle><CardDescription>Set a theme and submission window.</CardDescription></CardHeader><CardContent><ChallengeCreateForm /></CardContent></Card>
    <Card><CardHeader><CardTitle>All challenges</CardTitle><CardDescription>{challenges.length} challenge(s)</CardDescription></CardHeader><CardContent className="space-y-0">
      {challenges.map((challenge) => <div key={challenge.id} className="flex flex-wrap items-center justify-between gap-4 border-t py-4 first:border-t-0"><div><p className="font-medium">{challenge.title}</p><p className="mt-1 text-sm text-muted-foreground">{challenge.theme || challenge.slug} · {formatDate(challenge.startDate)} – {formatDate(challenge.endDate)} · {challenge._count.submissions} submissions</p></div><Badge variant={challenge.isActive ? "default" : "outline"}>{challenge.isActive ? "Active" : "Inactive"}</Badge></div>)}
      {challenges.length === 0 && <p className="py-5 text-sm text-muted-foreground">No challenges created yet.</p>}
    </CardContent></Card>
  </main>;
}
