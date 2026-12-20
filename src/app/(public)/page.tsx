import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "ThoughtBuilding — Build thoughts. Share ideas.",
  description: "Discover thoughtful essays, ideas, and stories from a global English and Bengali writing community.",
  alternates: { canonical: "/" },
};

async function getHomeData() {
  const [latest, categories, authors] = await Promise.all([
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }],
      take: 6,
      include: {
        author: { include: { profile: true } },
        category: true,
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 8 }),
    prisma.user.findMany({
      where: { status: "ACTIVE", profile: { isPublic: true } },
      include: { profile: true, authorScore: true, _count: { select: { articles: true, followers: true } } },
      orderBy: [{ authorScore: { totalScore: "desc" } }],
      take: 4,
    }),
  ]);
  return { latest, categories, authors };
}

function authorName(a: { author: { name: string | null; profile: { displayName: string | null } | null } }) {
  return a.author.profile?.displayName || a.author.name || "Author";
}

export default async function HomePage() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const { latest, categories, authors } = await getHomeData().catch(() => ({ latest: [], categories: [], authors: [] }));
  const featured = latest[0];
  const secondary = latest.slice(1, 4);
  const more = latest.slice(4, 6);

  return (
    <main className="bg-background">
      {/* Hero */}
      <section className="border-b border-border/80">
        <div className="mx-auto grid max-w-[1400px] gap-0 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="py-14 sm:py-20 lg:border-r lg:border-border/80 lg:py-24 lg:pr-14">
            <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
              <span className="inline-block h-px w-8 bg-primary/60" />
              A Global Multilingual Writing Community
            </p>
            <h1 className="mt-7 max-w-4xl font-serif text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.96] tracking-[-0.035em] text-balance">
              Where thoughtful ideas find their audience.
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-8 text-muted-foreground sm:text-[19px]">
              {t("heroDescription")}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/explore">
                <Button size="lg" className="gap-2">
                  {t("exploreArticles")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button size="lg" variant="outline" className="gap-2">
                  {t("startWriting")}
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="mt-14 grid grid-cols-3 gap-6 border-t border-border/70 pt-7 max-w-lg">
              <div>
                <p className="font-serif text-2xl font-semibold">EN / BN</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">Languages</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold">Editorial</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">Review first</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold">Global</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">Community</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border/80 py-10 lg:border-t-0 lg:py-24 lg:pl-14">
            <div className="flex items-center justify-between border-b border-border/70 pb-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">From the journal</p>
              <Link href="/explore" className="text-[12px] text-muted-foreground hover:text-foreground">
                View all
              </Link>
            </div>

            {featured ? (
              <div className="pt-6">
                <Link href={`/article/${featured.slug}`} className="group block">
                  <p className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    <span>{featured.category?.name || "Essay"}</span>
                    <span className="h-px w-4 bg-border" />
                    <span>{featured.language === "BN" ? "বাংলা" : "English"}</span>
                  </p>
                  <h2 className="font-serif text-3xl font-semibold leading-[1.08] tracking-[-0.02em] transition-colors group-hover:text-primary sm:text-4xl">
                    {featured.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted-foreground line-clamp-3">
                    {featured.subtitle || featured.excerpt || "Read this story on ThoughtBuilding."}
                  </p>
                  <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="text-foreground/85">{authorName(featured)}</span>
                    <span className="h-3 w-px bg-border" />
                    <span>{featured.publishedAt ? formatDate(featured.publishedAt) : ""}</span>
                  </div>
                </Link>

                <div className="mt-10 space-y-0 border-t border-border/70">
                  {secondary.map((article) => (
                    <Link
                      key={article.id}
                      href={`/article/${article.slug}`}
                      className="group grid grid-cols-[1fr_auto] gap-4 border-b border-border/60 py-5"
                    >
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                          {article.category?.name || "Article"}
                        </p>
                        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug tracking-[-0.01em] group-hover:text-primary transition-colors">
                          {article.title}
                        </h3>
                      </div>
                      <span className="pt-6 text-xs text-muted-foreground">{article.readingTimeMin} min</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-14">
                <p className="font-serif text-3xl font-semibold tracking-tight">The first stories start here.</p>
                <p className="mt-4 max-w-md leading-7 text-muted-foreground">
                  Publish your first article to bring this space to life. ThoughtBuilding is ready for writers and readers.
                </p>
                <Link href="/auth/sign-up" className="mt-6 inline-block">
                  <Button variant="outline">Create an account</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Latest / Editorial strip */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 flex items-end justify-between gap-6 border-b border-border/80 pb-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("latest")}</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">Fresh perspectives</h2>
          </div>
          <Link href="/explore" className="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            {nav("explore")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {latest.length === 0 ? (
          <div className="border border-dashed border-border px-6 py-14 text-center">
            <p className="font-serif text-2xl font-semibold">No published articles yet</p>
            <p className="mt-3 text-muted-foreground">Seed the database or publish your first article to see it here.</p>
          </div>
        ) : (
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {(latest.length > 1 ? latest.slice(1) : latest).slice(0, 6).map((article, idx) => (
              <Link key={article.id} href={`/article/${article.slug}`} className="group block border-t border-foreground/15 pt-5">
                <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  <span>{article.category?.name || "Article"}</span>
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-5 font-serif text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.02em] group-hover:text-primary transition-colors">
                  {article.title}
                </h3>
                <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">
                  {article.subtitle || article.excerpt || "Read this story on ThoughtBuilding."}
                </p>
                <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="text-foreground/80">{authorName(article)}</span>
                  <span className="h-3 w-px bg-border" />
                  <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="border-y border-border/80 bg-muted/20 dark:bg-muted/10">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.38fr_0.62fr] lg:py-20">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("exploreCategories")}</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.02em] sm:text-5xl">
              Find the conversation that matters to you.
            </h2>
            <p className="mt-6 max-w-md leading-7 text-muted-foreground">
              From technology and research to culture and personal essays — ThoughtBuilding gives every subject a thoughtful home.
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
            {(categories.length ? categories : []).map((cat, i) => (
              <Link key={cat.id} href={`/category/${cat.slug}`} className="group flex items-start justify-between gap-6 border-t border-border/70 py-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">0{i + 1}</p>
                  <p className="mt-2 font-serif text-2xl font-semibold tracking-[-0.01em] group-hover:text-primary transition-colors">{cat.name}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground line-clamp-2">{cat.description}</p>
                </div>
                <ArrowUpRight className="mt-6 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Authors + CTA */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.68fr_0.32fr]">
          <div>
            <div className="mb-10 border-b border-border/80 pb-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("popularAuthors")}</p>
              <h2 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">Voices worth following</h2>
            </div>
            <div className="grid gap-0 sm:grid-cols-2">
              {authors.map((u) => (
                <Link key={u.id} href={`/author/${u.profile?.username || u.id}`} className="group border-t border-border/70 py-6 pr-0 sm:pr-8">
                  <div className="flex items-start gap-4">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border bg-background font-serif text-lg text-foreground/80">
                      {(u.profile?.displayName || u.name || "A").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-2xl font-semibold tracking-[-0.01em] group-hover:text-primary transition-colors">
                        {u.profile?.displayName || u.name}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">@{u.profile?.username || "author"}</p>
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{u.profile?.bio || "Writer on ThoughtBuilding."}</p>
                      <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {u._count.articles} articles · {u._count.followers} followers
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
              {authors.length === 0 && (
                <div className="border-t border-border/70 py-8 text-muted-foreground sm:col-span-2">
                  Authors will appear here once profiles are created.
                </div>
              )}
            </div>
          </div>

          <div className="lg:border-l lg:border-border/70 lg:pl-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">For writers</p>
            <h3 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-[-0.02em]">
              Build a home for your ideas.
            </h3>
            <p className="mt-5 leading-7 text-muted-foreground">
              Publish in English or বাংলা, grow a readership, and become part of a community that values substance.
            </p>
            <div className="mt-8 space-y-4 border-t border-border/70 pt-6 text-sm">
              {["Editorial review for quality", "Author profile and reputation", "Multilingual by design", "Built to grow with you"].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-2 h-px w-4 bg-primary/60" />
                  <span className="text-foreground/85">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3">
              <Link href="/auth/sign-up"><Button className="w-full">Create author profile</Button></Link>
              <Link href="/about"><Button variant="outline" className="w-full">About ThoughtBuilding</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-border/80 bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary-foreground/70">Newsletter</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">{t("newsletterTitle")}</h2>
            <p className="mt-5 max-w-md leading-7 text-primary-foreground/75">{t("newsletterDescription")}</p>
          </div>
          <div>
            <form action="/api/newsletter" method="post" className="flex flex-col gap-3 sm:flex-row">
              <input
                name="email"
                type="email"
                required
                placeholder={t("newsletterPlaceholder")}
                className="flex h-12 w-full rounded-[4px] border border-primary-foreground/20 bg-primary-foreground/5 px-4 py-2 text-sm text-primary-foreground placeholder:text-primary-foreground/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/30"
              />
              <Button type="submit" variant="outline" className="h-12 border-primary-foreground/30 bg-primary-foreground text-primary hover:bg-primary-foreground/[0.92] sm:shrink-0">
                {t("newsletterButton")}
              </Button>
            </form>
            <p className="mt-4 text-xs text-primary-foreground/55">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
