import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Authors",
  description: "Meet the writers and thinkers building ThoughtBuilding.",
};

export const dynamic = "force-dynamic";

export default async function AuthorsPage() {
  const t = await getTranslations("browse");
  const authors = await prisma.user.findMany({
    where: { status: "ACTIVE", profile: { isPublic: true } },
    include: { profile: true, authorScore: true, _count: { select: { articles: true, followers: true } } },
    orderBy: [{ authorScore: { totalScore: "desc" } }, { createdAt: "desc" }],
    take: 24,
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("authorsEyebrow")}</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{t("authorsTitle")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t("authorsDescription")}</p>
      </div>
      <div className="grid gap-x-10 gap-y-0 md:grid-cols-2 xl:grid-cols-3">
        {authors.map((u) => (
          <Link key={u.id} href={`/author/${u.profile?.username || u.id}`} className="group border-t border-border/70 py-7">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border bg-background font-serif text-lg text-foreground/80">
                {(u.profile?.displayName || u.name || "A").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-serif text-3xl font-semibold tracking-[-0.01em] transition-colors group-hover:text-primary">
                  {u.profile?.displayName || u.name}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">@{u.profile?.username}</p>
                <p className="mt-4 line-clamp-2 text-[15px] leading-7 text-muted-foreground">{u.profile?.bio || t("writerFallback")}</p>
                <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {t("authorStats", { articles: u._count.articles, followers: u._count.followers, level: u.authorScore?.level ?? 1 })}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
