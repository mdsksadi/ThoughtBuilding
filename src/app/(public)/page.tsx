import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BookOpen, Sparkles, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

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
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 10 }),
    prisma.user.findMany({
      where: { status: "ACTIVE", profile: { isPublic: true } },
      include: { profile: true, authorScore: true, _count: { select: { articles: true, followers: true } } },
      orderBy: [{ authorScore: { totalScore: "desc" } }],
      take: 4,
    }),
  ]);
  return { latest, categories, authors };
}

export default async function HomePage() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const { latest, categories, authors } = await getHomeData().catch(() => ({ latest: [], categories: [], authors: [] }));

  return (
    <main>
      {/* Hero */}
      <section className="border-b bg-[radial-gradient(ellipse_at_top,_hsl(var(--primary)/0.10),_transparent_55%),linear-gradient(to_bottom,_hsl(var(--background)),_hsl(var(--muted)/0.35))]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="animate-fade-in">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              A Global Multilingual Writing Community
            </p>
            <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              {t("heroDescription")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/explore">
                <Button size="lg" className="gap-2">
                  {t("exploreArticles")} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button size="lg" variant="outline">
                  {t("startWriting")}
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" />Editorial publishing</span>
              <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-primary" />Community-first</span>
              <span className="inline-flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Built for growth</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-primary/5 blur-2xl" />
            <Card className="overflow-hidden border-primary/10 shadow-sm">
              <CardHeader className="border-b bg-muted/30">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-serif text-2xl">A home for thoughtful writing</CardTitle>
                    <CardDescription className="mt-1">Publish in English and বাংলা. Grow with readers.</CardDescription>
                  </div>
                  <Badge variant="secondary">EN / বাংলা</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {[
                    { title: "Editorial review that protects quality", meta: "Trust & credibility" },
                    { title: "Author profiles, rankings, and achievements", meta: "Recognition" },
                    { title: "Multilingual publishing with translation links", meta: "Global reach" },
                    { title: "Future-ready monetization architecture", meta: "Sustainable growth" },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start justify-between gap-4 p-5">
                      <div>
                        <p className="font-medium leading-6">{item.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{item.meta}</p>
                      </div>
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Latest Articles */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">{t("latest")}</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Fresh from the community</h2>
          </div>
          <Link href="/explore" className="text-sm font-medium text-primary hover:underline underline-offset-4">
            {nav("explore")}
          </Link>
        </div>

        {latest.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-10 text-center">
              <p className="font-serif text-2xl font-semibold">No published articles yet</p>
              <p className="mt-2 text-muted-foreground">Seed the database or publish your first article to see it here.</p>
              <div className="mt-5 flex justify-center gap-3">
                <Link href="/auth/sign-up"><Button>{t("startWriting")}</Button></Link>
                <Link href="/explore"><Button variant="outline">Explore</Button></Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((article) => (
              <Link key={article.id} href={`/article/${article.slug}`} className="group">
                <Card className="h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="aspect-[16/9] bg-gradient-to-br from-primary/10 via-muted to-accent" />
                  <CardHeader>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {article.category && <Badge variant="secondary">{article.category.name}</Badge>}
                      <span className="text-xs text-muted-foreground">{article.language === "BN" ? "বাংলা" : "English"}</span>
                    </div>
                    <CardTitle className="font-serif text-2xl leading-snug group-hover:text-primary transition-colors">
                      {article.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-sm leading-6">
                      {article.subtitle || article.excerpt || "Read this story on ThoughtBuilding."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{article.author.profile?.displayName || article.author.name || "Author"}</span>
                    <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="border-y bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="mb-8">
            <p className="text-sm font-medium text-primary">{t("exploreCategories")}</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Find your corner of curiosity</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(categories.length ? categories : []).map((cat) => (
              <Link key={cat.id} href={`/category/${cat.slug}`}>
                <Card className="h-full transition-colors hover:border-primary/30 hover:bg-background">
                  <CardContent className="p-5">
                    <p className="font-medium">{cat.name}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{cat.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Authors / CTA */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-8">
            <p className="text-sm font-medium text-primary">{t("popularAuthors")}</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Voices worth following</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {authors.map((u) => (
              <Card key={u.id}>
                <CardContent className="flex items-start gap-4 p-5">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 font-serif text-lg font-semibold text-primary">
                    {(u.profile?.displayName || u.name || "A").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{u.profile?.displayName || u.name}</p>
                    <p className="truncate text-sm text-muted-foreground">@{u.profile?.username || "author"}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{u.profile?.bio || "Writer on ThoughtBuilding."}</p>
                    <div className="mt-3 flex gap-3 text-xs text-muted-foreground">
                      <span>{u._count.articles} articles</span>
                      <span>{u._count.followers} followers</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {authors.length === 0 && (
              <Card className="border-dashed sm:col-span-2"><CardContent className="p-8 text-sm text-muted-foreground">Authors will appear here once profiles are created.</CardContent></Card>
            )}
          </div>
        </div>

        <Card className="h-fit border-primary/15 bg-primary/[0.03]">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Start building your voice</CardTitle>
            <CardDescription>Write in English or বাংলা, submit for review, and grow with a real community.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/auth/sign-up" className="block"><Button className="w-full">Create author profile</Button></Link>
            <Link href="/about" className="block"><Button variant="outline" className="w-full">Learn about ThoughtBuilding</Button></Link>
            <div className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Platform principles</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Quality through editorial review</li>
                <li>Transparent author reputation</li>
                <li>Multilingual by design</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Challenges / Newsletter */}
      <section className="border-t bg-muted/20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <p className="text-sm font-medium text-primary">{t("writingChallenges")}</p>
              <CardTitle className="font-serif text-2xl">Write with purpose</CardTitle>
              <CardDescription>Monthly prompts and editorial themes to help writers grow and get discovered.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {["Article of the Month", "Best Bengali Article", "Best Technology Article"].map((name) => (
                  <div key={name} className="flex items-center justify-between rounded-lg border bg-background px-4 py-3">
                    <span className="text-sm font-medium">{name}</span>
                    <Badge variant="muted">Coming soon</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <p className="text-sm font-medium text-primary">Newsletter</p>
              <CardTitle className="font-serif text-2xl">{t("newsletterTitle")}</CardTitle>
              <CardDescription>{t("newsletterDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/newsletter" method="post" className="flex flex-col gap-3 sm:flex-row">
                <input
                  name="email"
                  type="email"
                  required
                  placeholder={t("newsletterPlaceholder")}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <Button type="submit" className="sm:shrink-0">{t("newsletterButton")}</Button>
              </form>
              <p className="mt-3 text-xs text-muted-foreground">No spam. Unsubscribe anytime. Stored locally in this development build.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
