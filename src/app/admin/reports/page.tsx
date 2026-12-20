import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canModerate } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReportStatusForm } from "@/components/admin/report-status-form";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/reports");
  if (!canModerate(session.user.roles)) redirect("/dashboard");

  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { reporter: { select: { name: true, email: true } }, article: { select: { title: true, slug: true } }, comment: { select: { body: true } } },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Reports & moderation</h1>
        <p className="mt-3 text-muted-foreground">Review user reports and update their status.</p>
      </div>
      <div className="space-y-4">
        {reports.map((r) => (
          <Card key={r.id}>
            <CardHeader className="gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-lg">{r.targetType} report</CardTitle>
                <Badge variant="outline">{r.status}</Badge>
              </div>
              <CardDescription>
                By {r.reporter.name || r.reporter.email} · {formatDate(r.createdAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm"><span className="text-muted-foreground">Reason:</span> {r.reason}</p>
              {r.details && <p className="text-sm text-muted-foreground">{r.details}</p>}
              {r.article && <p className="text-sm">Article: <Link className="text-primary hover:underline" href={`/article/${r.article.slug}`}>{r.article.title}</Link></p>}
              {r.comment && <p className="text-sm text-muted-foreground">Comment: {r.comment.body.slice(0, 160)}</p>}
              <ReportStatusForm reportId={r.id} />
            </CardContent>
          </Card>
        ))}
        {reports.length === 0 && <p className="text-sm text-muted-foreground">No reports yet.</p>}
      </div>
    </main>
  );
}
