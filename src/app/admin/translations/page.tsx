import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canReview } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TranslationReviewActions } from "@/components/admin/translation-review-actions";

export const dynamic = "force-dynamic";
export default async function TranslationReviewPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/translations");
  if (!canReview(session.user.roles)) redirect("/dashboard");
  const translations = await prisma.articleTranslation.findMany({
    where: { status: "SUBMITTED" }, orderBy: { updatedAt: "asc" },
    include: { article: { select: { id: true, slug: true, title: true, author: { select: { name: true, email: true } } } } },
  });
  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <header className="mb-8"><p className="text-sm font-medium text-primary">Admin</p><h1 className="mt-2 font-serif text-4xl font-semibold">Translation review</h1><p className="mt-3 text-muted-foreground">Review translations before publication.</p></header>
    <div className="space-y-4">{translations.map((translation) => <Card key={translation.id}><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>{translation.title}</CardTitle><CardDescription className="mt-1">{translation.language === "BN" ? "বাংলা" : "English"} translation of <Link className="text-foreground underline" href={`/article/${translation.article.slug}`}>{translation.article.title}</Link></CardDescription></div><Badge variant="outline">Submitted {formatDate(translation.updatedAt)}</Badge></div></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">By {translation.article.author.name || translation.article.author.email}</p>{translation.excerpt && <p className="text-sm leading-6">{translation.excerpt}</p>}<TranslationReviewActions translationId={translation.id} /></CardContent></Card>)}{translations.length === 0 && <p className="text-sm text-muted-foreground">No translations are awaiting review.</p>}</div>
  </main>;
}
