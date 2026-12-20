import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: { username: string } };

export default async function AuthorProfilePage({ params }: Props) {
  const { username } = params;
  const user = await prisma.user.findFirst({
    where: { profile: { username }, status: "ACTIVE" },
    include: {
      profile: true,
      authorScore: true,
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { category: true },
      },
      _count: { select: { followers: true, following: true, articles: true } },
    },
  }).catch(() => null);

  if (!user || !user.profile || !user.profile.isPublic) notFound();

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <section className="border-b border-border/80 pb-10">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-start">
          <div className="grid h-20 w-20 place-items-center rounded-full border border-border bg-background font-serif text-3xl text-foreground/80">
            {(user.profile.displayName || user.name || "A").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Author</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-5xl font-semibold tracking-[-0.03em]">{user.profile.displayName || user.name}</h1>
              <Badge variant="outline">Level {user.authorScore?.level ?? 1}</Badge>
            </div>
            <p className="mt-3 text-muted-foreground">@{user.profile.username}{user.profile.profession ? ` · ${user.profile.profession}` : ""}</p>
            {user.profile.bio && <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">{user.profile.bio}</p>}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span><strong className="font-medium text-foreground">{user._count.articles}</strong> articles</span>
              <span><strong className="font-medium text-foreground">{user._count.followers}</strong> followers</span>
              <span><strong className="font-medium text-foreground">{user._count.following}</strong> following</span>
              {user.profile.country && <span>{user.profile.country}</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-8 flex items-end justify-between border-b border-border/70 pb-5">
          <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">Published articles</h2>
          <p className="text-sm text-muted-foreground">{user.articles.length} stories</p>
        </div>
        <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {user.articles.map((article, idx) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
              <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                <span>{article.category?.name || "Article"}</span>
                <span>{String(idx + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-5 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] transition-colors group-hover:text-primary">{article.title}</h3>
              <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
              <p className="mt-6 text-sm text-muted-foreground">{article.publishedAt ? formatDate(article.publishedAt) : ""}</p>
            </Link>
          ))}
          {user.articles.length === 0 && <p className="text-muted-foreground">No published articles yet.</p>}
        </div>
      </section>
    </main>
  );
}
