import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import { reviewArticle } from "@/server/actions/articles";

export const dynamic = "force-dynamic";
type Props = { params: { id: string } };

function ReviewAction({ id, decision, label, variant = "default" }: { id: string; decision: "UNDER_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED" | "PUBLISHED"; label: string; variant?: "default" | "outline" | "secondary" }) {
  return (
    <form action={async (formData) => {
      "use server";
      await reviewArticle({ articleId: id, decision, notes: String(formData.get("notes") || "") });
    }} className="space-y-2 rounded-lg border p-3">
      <p className="text-sm font-medium">{label}</p>
      <Textarea name="notes" placeholder="Optional notes to author / internal context" className="min-h-[80px]" />
      <Button type="submit" variant={variant}>{label}</Button>
    </form>
  );
}

export default async function AdminReviewDetailPage({ params }: Props) {
  await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
  const article = await prisma.article.findUnique({
    where: { id: params.id },
    include: {
      author: { include: { profile: true } },
      category: true,
      tags: { include: { tag: true } },
      editorialReviews: { include: { reviewer: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!article) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Editorial Review</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">{article.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">By {article.author.profile?.displayName || article.author.name} · Status <span className="font-medium text-foreground">{article.status}</span></p>
        </div>
        <Button variant="outline" asChild><Link href="/admin/reviews">Back to queue</Link></Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{article.language === "BN" ? "বাংলা" : "English"}</Badge>
                {article.category && <Badge variant="secondary">{article.category.name}</Badge>}
                <Badge variant="outline">{article.status.replace(/_/g, " ")}</Badge>
              </div>
              <CardTitle className="font-serif text-2xl">{article.title}</CardTitle>
              {article.subtitle && <CardDescription className="text-base">{article.subtitle}</CardDescription>}
            </CardHeader>
            <CardContent>
              <div className="prose-article">
                {article.excerpt && <p className="text-lg leading-8">{article.excerpt}</p>}
                {article.contentText ? <p>{article.contentText}</p> : <p className="text-muted-foreground">No plain-text content extracted.</p>}
              </div>
              {article.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
                  {article.tags.map((t) => <Badge key={t.tagId} variant="outline">#{t.tag.name}</Badge>)}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Review history</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {article.editorialReviews.length === 0 && <p className="text-sm text-muted-foreground">No review history yet.</p>}
              {article.editorialReviews.map((r) => (
                <div key={r.id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium">{r.decision.replace(/_/g, " ")}</span>
                    <span className="text-muted-foreground">by {r.reviewer.name || r.reviewer.email}</span>
                    <span className="text-muted-foreground">· {formatDate(r.createdAt)}</span>
                  </div>
                  {r.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{r.notes}</p>}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Actions</CardTitle><CardDescription>Author will receive a notification for each decision.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <ReviewAction id={article.id} decision="UNDER_REVIEW" label="Mark under review" variant="outline" />
              <ReviewAction id={article.id} decision="CHANGES_REQUESTED" label="Request changes" variant="outline" />
              <ReviewAction id={article.id} decision="APPROVED" label="Approve" variant="secondary" />
              <ReviewAction id={article.id} decision="PUBLISHED" label="Publish" />
              <ReviewAction id={article.id} decision="REJECTED" label="Reject" variant="outline" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p><span className="text-foreground">Slug:</span> {article.slug}</p>
              <p><span className="text-foreground">Created:</span> {formatDate(article.createdAt)}</p>
              <p><span className="text-foreground">Updated:</span> {formatDate(article.updatedAt)}</p>
              {article.submittedAt && <p><span className="text-foreground">Submitted:</span> {formatDate(article.submittedAt)}</p>}
              {article.publishedAt && <p><span className="text-foreground">Published:</span> {formatDate(article.publishedAt)}</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
