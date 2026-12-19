import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const reviewStatuses = ["SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "DRAFT", "PUBLISHED"] as const;

export default async function AdminReviewsPage({ searchParams }: { searchParams: { status?: string } }) {
  await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
  const status = reviewStatuses.includes((searchParams.status as any)) ? (searchParams.status as any) : undefined;

  const articles = await prisma.article.findMany({
    where: status ? { status } : { status: { in: ["SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUESTED", "APPROVED"] } },
    orderBy: [{ submittedAt: "desc" }, { updatedAt: "desc" }],
    include: { author: { include: { profile: true } }, category: true },
    take: 50,
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Admin</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Editorial review queue</h1>
          <p className="mt-3 text-muted-foreground">Review submissions, request changes, approve, or publish articles.</p>
        </div>
        <Button variant="outline" asChild><Link href="/admin">Admin home</Link></Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/reviews" className={`rounded-md border px-3 py-1.5 text-sm ${!status ? "bg-primary text-primary-foreground" : "bg-background"}`}>Queue</Link>
        {["SUBMITTED","UNDER_REVIEW","CHANGES_REQUESTED","APPROVED","PUBLISHED","REJECTED"].map((s) => (
          <Link key={s} href={`/admin/reviews?status=${s}`} className={`rounded-md border px-3 py-1.5 text-sm ${status===s ? "bg-primary text-primary-foreground" : "bg-background"}`}>{s.replace(/_/g," ")}</Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Articles</CardTitle>
          <CardDescription>{articles.length} item(s)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {articles.length === 0 && <p className="text-sm text-muted-foreground">No articles in this queue.</p>}
          {articles.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{a.title}</p>
                  <Badge variant="outline">{a.status.replace(/_/g, " ")}</Badge>
                  {a.category && <span className="text-xs text-muted-foreground">{a.category.name}</span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  By {a.author.profile?.displayName || a.author.name} · Updated {formatDate(a.updatedAt)}{a.submittedAt ? ` · Submitted ${formatDate(a.submittedAt)}` : ""}
                </p>
              </div>
              <Button asChild><Link href={`/admin/reviews/${a.id}`}>Review</Link></Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
