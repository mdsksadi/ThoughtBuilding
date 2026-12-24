import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { SubmitArticleButton } from "@/components/dashboard/submit-article-button";
import { DeleteDraftButton } from "@/components/dashboard/delete-draft-button";
import { canReview } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function statusVariant(status: string) {
  switch (status) {
    case "PUBLISHED": return "default" as const;
    case "APPROVED": return "secondary" as const;
    case "REJECTED": return "destructive" as const;
    default: return "outline" as const;
  }
}

export default async function DashboardPage() {
  const t = await getTranslations("dashboardPage");
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard");

  const [articles, counts, bookmarkCount, followingCount, unreadNotifications] = await Promise.all([
    prisma.article.findMany({
      where: { authorId: session.user.id },
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: { category: true, _count: { select: { likes: true, comments: true } } },
    }),
    prisma.article.groupBy({
      by: ["status"],
      where: { authorId: session.user.id },
      _count: { _all: true },
    }),
    prisma.bookmark.count({ where: { userId: session.user.id } }).catch(() => 0),
    prisma.follow.count({ where: { followerId: session.user.id } }).catch(() => 0),
    prisma.notification.count({ where: { userId: session.user.id, isRead: false } }).catch(() => 0),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const stats = [
    { label: t("drafts"), value: countMap.DRAFT || 0 },
    { label: t("submitted"), value: (countMap.SUBMITTED || 0) + (countMap.UNDER_REVIEW || 0) },
    { label: t("published"), value: countMap.PUBLISHED || 0 },
    { label: t("rejectedChanges"), value: (countMap.REJECTED || 0) + (countMap.CHANGES_REQUESTED || 0) },
  ];
  const statusLabels: Record<string, string> = {
    DRAFT: t("statusDraft"),
    SUBMITTED: t("statusSubmitted"),
    UNDER_REVIEW: t("statusUnderReview"),
    APPROVED: t("statusApproved"),
    PUBLISHED: t("statusPublished"),
    REJECTED: t("statusRejected"),
    CHANGES_REQUESTED: t("statusChangesRequested"),
    ARCHIVED: t("statusArchived"),
  };

  const isReviewer = canReview(session.user.roles);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">{t("eyebrow")}</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">{t("welcome", { name: session.user.name || t("writer") })}</h1>
          <p className="mt-3 text-muted-foreground">{t("description")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isReviewer && <Button variant="outline" asChild><Link href="/admin/reviews">{t("reviewQueue")}</Link></Button>}
          <Button asChild><Link href="/dashboard/articles/new">{t("createArticle")}</Link></Button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></CardContent></Card>
        ))}
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Link href="/dashboard/bookmarks" className="rounded-[var(--radius)] border border-border bg-card p-5 transition-colors hover:bg-muted/30">
          <p className="text-sm text-muted-foreground">{t("bookmarks")}</p>
          <p className="mt-2 text-2xl font-semibold">{bookmarkCount}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("savedArticles")}</p>
        </Link>
        <Link href="/dashboard/following" className="rounded-[var(--radius)] border border-border bg-card p-5 transition-colors hover:bg-muted/30">
          <p className="text-sm text-muted-foreground">{t("following")}</p>
          <p className="mt-2 text-2xl font-semibold">{followingCount}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("authorsFollow")}</p>
        </Link>
        <Link href="/dashboard/notifications" className="rounded-[var(--radius)] border border-border bg-card p-5 transition-colors hover:bg-muted/30">
          <p className="text-sm text-muted-foreground">{t("notifications")}</p>
          <p className="mt-2 text-2xl font-semibold">{unreadNotifications}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("unreadUpdates")}</p>
        </Link>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Button variant="outline" asChild><Link href="/dashboard/reading-lists">{t("readingLists")}</Link></Button>
        <Button variant="outline" asChild><Link href="/dashboard/profile">{t("profileSettings")}</Link></Button>
      </div>

      {isReviewer && (
        <Card className="mb-8 border-primary/20 bg-primary/[0.02]">
          <CardHeader>
            <CardTitle>{t("editorialAdmin")}</CardTitle>
            <CardDescription>{t("reviewAccess")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild><Link href="/admin">{t("adminDashboard")}</Link></Button>
            <Button variant="outline" asChild><Link href="/admin/reviews">{t("openReviewQueue")}</Link></Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("myArticles")}</CardTitle>
          <CardDescription>{t("articlesDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {articles.length === 0 && <p className="text-sm text-muted-foreground">{t("noArticles")}</p>}
          {articles.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{a.title}</p>
                  <Badge variant={statusVariant(a.status)}>{statusLabels[a.status] || a.status}</Badge>
                  {a.category && <span className="text-xs text-muted-foreground">{a.category.name}</span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{t("updated", { date: formatDate(a.updatedAt) })} · {t("likes", { count: a._count.likes })} · {t("comments", { count: a._count.comments })}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" asChild><Link href={`/dashboard/articles/${a.id}/edit`}>{t("edit")}</Link></Button>
                {["DRAFT","CHANGES_REQUESTED","REJECTED"].includes(a.status) && <SubmitArticleButton articleId={a.id} />}
                {a.status !== "PUBLISHED" && <DeleteDraftButton articleId={a.id} />}
                {a.status === "PUBLISHED" && <Button variant="ghost" asChild><Link href={`/article/${a.slug}`}>{t("view")}</Link></Button>}
                {a.status === "PUBLISHED" && <Button variant="outline" size="sm" asChild><Link href={`/dashboard/articles/${a.id}/translate`}>{t("translate")}</Link></Button>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
