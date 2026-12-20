import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Explore articles",
  description: "Discover thoughtful essays, ideas, and stories from the ThoughtBuilding community.",
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams?: {
    q?: string;
    category?: string;
    language?: string;
    sort?: string;
    page?: string;
  };
};

const PAGE_SIZE = 12;

type ArticleListItem = Prisma.ArticleGetPayload<{
  include: { author: { include: { profile: true } }; category: true };
}>;

export default async function ExplorePage({ searchParams }: Props) {
  const t = await getTranslations("explorePage");
  const q = (searchParams?.q || "").trim();
  const category = (searchParams?.category || "").trim();
  const language = (searchParams?.language || "").trim();
  const sort = (searchParams?.sort || "latest").trim();
  const page = Math.max(1, parseInt(searchParams?.page || "1", 10) || 1);

  const where: Prisma.ArticleWhereInput = {
    status: "PUBLISHED",
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { subtitle: { contains: q, mode: "insensitive" as const } },
            { excerpt: { contains: q, mode: "insensitive" as const } },
            { contentText: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(language === "EN" || language === "BN" ? { language: language as "EN" | "BN" } : {}),
  };

  const orderBy =
    sort === "oldest"
      ? [{ publishedAt: "asc" as const }]
      : sort === "most_read"
        ? [{ views: { _count: "desc" as const } }, { publishedAt: "desc" as const }]
        : sort === "most_liked"
          ? [{ likes: { _count: "desc" as const } }, { publishedAt: "desc" as const }]
          : [{ publishedAt: "desc" as const }];

  const [categories, total, articles] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.article.count({ where }).catch(() => 0),
    prisma.article
      .findMany({
        where,
        orderBy,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: { author: { include: { profile: true } }, category: true },
      })
      .catch((): ArticleListItem[] => []),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (language) params.set("language", language);
    if (sort && sort !== "latest") params.set("sort", sort);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return `/explore${qs ? `?${qs}` : ""}`;
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t("description")}</p>
      </div>

      <form action="/explore" className="mb-10 grid gap-3 border-b border-border/70 pb-8 md:grid-cols-[1fr_220px_180px_180px_auto] md:items-end">
        <div className="space-y-2">
          <label htmlFor="q" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("search")}</label>
          <Input id="q" name="q" defaultValue={q} placeholder={t("searchPlaceholder")} />
        </div>
        <div className="space-y-2">
          <label htmlFor="category" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("category")}</label>
          <select id="category" name="category" defaultValue={category} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="">{t("allCategories")}</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="language" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("language")}</label>
          <select id="language" name="language" defaultValue={language} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="">{t("allLanguages")}</option>
            <option value="EN">{t("english")}</option>
            <option value="BN">{t("bengali")}</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="sort" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("sort")}</label>
          <select id="sort" name="sort" defaultValue={sort} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="latest">{t("latest")}</option>
            <option value="oldest">{t("oldest")}</option>
            <option value="most_liked">{t("mostLiked")}</option>
            <option value="most_read">{t("mostRead")}</option>
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit">{t("apply")}</Button>
          {(q || category || language || (sort && sort !== "latest")) && <Button type="button" variant="ghost" asChild><Link href="/explore">{t("reset")}</Link></Button>}
        </div>
      </form>

      <div className="mb-6 flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>{t("articleCount", { count: total })}</p>
        <p>{t("page", { page, total: totalPages })}</p>
      </div>

      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {articles.map((article, idx) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
            <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>{article.category?.name || t("articleFallback")}</span>
              <span>{String((page - 1) * PAGE_SIZE + idx + 1).padStart(2, "0")}</span>
            </div>
            <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] group-hover:text-primary transition-colors">{article.title}</h2>
            <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
            <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="text-foreground/80">{article.author.profile?.displayName || article.author.name}</span>
              <span className="h-3 w-px bg-border" />
              <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
              <span className="h-3 w-px bg-border" />
              <span>{article.language === "BN" ? "বাংলা" : "EN"}</span>
            </div>
          </Link>
        ))}
        {articles.length === 0 && (
          <div className="border border-dashed border-border px-6 py-14 text-center text-muted-foreground md:col-span-2 xl:col-span-3">
            {t("noResults")}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-between border-t border-border/70 pt-6">
          <Button variant="outline" asChild>
            <Link href={makeHref(page - 1)} aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>{t("previous")}</Link>
          </Button>
          <p className="text-sm text-muted-foreground">{t("page", { page, total: totalPages })}</p>
          <Button variant="outline" asChild>
            <Link href={makeHref(page + 1)} aria-disabled={page >= totalPages} className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>{t("next")}</Link>
          </Button>
        </div>
      )}
    </main>
  );
}
