import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { absoluteUrl } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { FollowButton } from "@/components/articles/follow-button";

export const dynamic = "force-dynamic";
type Props = { params: { username: string }; searchParams?: { page?: string } };
const PAGE_SIZE = 12;

async function getAuthor(username: string) {
  return prisma.user.findFirst({
    where: { profile: { username }, status: "ACTIVE" },
    include: { profile: true, authorScore: true, _count: { select: { followers: true, following: true, articles: { where: { status: "PUBLISHED" } } } } },
  }).catch(() => null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getAuthor(params.username);
  if (!user?.profile || !user.profile.isPublic) return { title: "Author not found" };
  const name = user.profile.displayName || user.name || user.profile.username;
  const description = user.profile.bio || `Read articles by ${name} on ThoughtBuilding.`;
  const url = absoluteUrl(`/author/${user.profile.username}`);
  return {
    title: `${name} (@${user.profile.username})`,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${name} | ThoughtBuilding`, description, url, type: "profile" },
  };
}

export default async function AuthorProfilePage({ params, searchParams }: Props) {
  const t = await getTranslations("browse");
  const { username } = params;
  const page = Math.max(1, parseInt(searchParams?.page || "1", 10) || 1);
  const [user, session] = await Promise.all([getAuthor(username), auth().catch(() => null)]);
  if (!user || !user.profile || !user.profile.isPublic) notFound();

  const viewerId = session?.user?.id;
  const isFollowing = viewerId
    ? await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: user.id } }, select: { id: true } }).then(Boolean).catch(() => false)
    : false;

  const [total, articles] = await Promise.all([
    prisma.article.count({ where: { authorId: user.id, status: "PUBLISHED" } }).catch(() => 0),
    prisma.article.findMany({
      where: { authorId: user.id, status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { category: true },
    }).catch(() => []),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <section className="border-b border-border/80 pb-10">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-start">
          <div className="grid h-20 w-20 place-items-center rounded-full border border-border bg-background font-serif text-3xl text-foreground/80">
            {(user.profile.displayName || user.name || "A").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("authorEyebrow")}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-5xl font-semibold tracking-[-0.03em]">{user.profile.displayName || user.name}</h1>
              <Badge variant="outline">{t("level", { level: user.authorScore?.level ?? 1 })}</Badge>
              <FollowButton targetUserId={user.id} initialFollowing={isFollowing} disabled={viewerId === user.id} />
            </div>
            <p className="mt-3 text-muted-foreground">@{user.profile.username}{user.profile.profession ? ` · ${user.profile.profession}` : ""}</p>
            {user.profile.bio && <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">{user.profile.bio}</p>}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span>{t("articles", { count: user._count.articles })}</span>
              <span>{t("followers", { count: user._count.followers })}</span>
              <span>{t("followingCount", { count: user._count.following })}</span>
              {user.profile.country && <span>{user.profile.country}</span>}
            </div>
            {!viewerId && <p className="mt-4 text-xs text-muted-foreground">{t("signInToFollow")}</p>}
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-8 flex items-end justify-between border-b border-border/70 pb-5">
          <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">{t("publishedArticles")}</h2>
          <p className="text-sm text-muted-foreground">{t("stories", { count: total })}</p>
        </div>
        <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article, idx) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
              <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                <span>{article.category?.name || t("articleFallback")}</span>
                <span>{String((page - 1) * PAGE_SIZE + idx + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-5 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] transition-colors group-hover:text-primary">{article.title}</h3>
              <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
              <p className="mt-6 text-sm text-muted-foreground">{article.publishedAt ? formatDate(article.publishedAt) : ""}</p>
            </Link>
          ))}
          {articles.length === 0 && <p className="text-muted-foreground">{t("authorEmpty")}</p>}
        </div>
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-between border-t border-border/70 pt-6">
            <Button variant="outline" asChild>
              <Link href={`/author/${username}?page=${page - 1}`} aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>{t("previous")}</Link>
            </Button>
            <p className="text-sm text-muted-foreground">{t("page", { page, total: totalPages })}</p>
            <Button variant="outline" asChild>
              <Link href={`/author/${username}?page=${page + 1}`} aria-disabled={page >= totalPages} className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>{t("next")}</Link>
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
