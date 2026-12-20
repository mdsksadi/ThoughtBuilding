import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SubmitArticleForm } from "@/components/challenges/submit-article-form";

export const dynamic = "force-dynamic";
type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const challenge = await prisma.writingChallenge.findUnique({
    where: { slug: params.slug },
    select: { title: true, description: true, theme: true, isActive: true },
  });
  if (!challenge || !challenge.isActive) return { title: "Challenge not found", robots: { index: false, follow: false } };
  const description = challenge.description || challenge.theme || `Join the ${challenge.title} writing challenge on ThoughtBuilding.`;
  return {
    title: challenge.title,
    description: description.slice(0, 300),
    alternates: { canonical: `/challenges/${params.slug}` },
    openGraph: { type: "article", title: challenge.title, description: description.slice(0, 300) },
  };
}

export default async function ChallengePage({ params }: Props) {
  const [challenge, session] = await Promise.all([
    prisma.writingChallenge.findUnique({
      where: { slug: params.slug },
      include: {
        submissions: {
          orderBy: { createdAt: "desc" },
          include: { article: { select: { id: true, title: true, slug: true, excerpt: true } }, user: { include: { profile: { select: { username: true, displayName: true } } } } },
        },
      },
    }),
    auth().catch(() => null),
  ]);
  if (!challenge || !challenge.isActive) notFound();
  const now = new Date();
  const status = now < challenge.startDate ? "Upcoming" : now <= challenge.endDate ? "Open" : "Closed";
  const [articles, existing] = session?.user?.id ? await Promise.all([
    prisma.article.findMany({ where: { authorId: session.user.id, status: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, select: { id: true, title: true } }),
    prisma.challengeSubmission.findMany({ where: { challengeId: challenge.id, userId: session.user.id }, select: { articleId: true } }),
  ]) : [[], []];
  const submittedIds = new Set(existing.map((item) => item.articleId));

  return <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
    <header className="border-b border-border/80 pb-8"><div className="flex items-center justify-between gap-4"><p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Writing challenge</p><Badge variant={status === "Open" ? "default" : "muted"}>{status}</Badge></div><h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em]">{challenge.title}</h1>{challenge.theme && <p className="mt-3 text-lg text-muted-foreground">Theme: {challenge.theme}</p>}<p className="mt-4 text-sm text-muted-foreground">{formatDate(challenge.startDate)} – {formatDate(challenge.endDate)}</p>{challenge.description && <p className="mt-6 max-w-3xl whitespace-pre-wrap text-[16px] leading-8 text-muted-foreground">{challenge.description}</p>}</header>
    {status === "Open" && <Card className="my-8"><CardHeader><CardTitle>Submit a published article</CardTitle><CardDescription>Choose one of your published articles. Each article can be submitted once.</CardDescription></CardHeader><CardContent>{session?.user?.id ? <SubmitArticleForm challengeId={challenge.id} articles={articles.map((article) => ({ ...article, submitted: submittedIds.has(article.id) }))} /> : <p className="text-sm text-muted-foreground">Sign in to submit an article.</p>}</CardContent></Card>}
    <section className="mt-10"><h2 className="font-serif text-3xl font-semibold">Submissions ({challenge.submissions.length})</h2><div className="mt-4 divide-y divide-border/70">{challenge.submissions.map((submission) => { const name = submission.user.profile?.displayName || submission.user.name || "Writer"; return <article key={submission.id} className="py-5"><div className="flex flex-wrap items-center justify-between gap-3"><Link className="font-serif text-2xl font-semibold hover:text-primary" href={`/article/${submission.article.slug}`}>{submission.article.title}</Link><Badge variant="outline">{submission.status}</Badge></div><p className="mt-2 text-sm text-muted-foreground">By {name} · {formatDate(submission.createdAt)}</p>{submission.article.excerpt && <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{submission.article.excerpt}</p>}</article>; })}{challenge.submissions.length === 0 && <p className="py-6 text-sm text-muted-foreground">No submissions yet.</p>}</div></section>
  </main>;
}
