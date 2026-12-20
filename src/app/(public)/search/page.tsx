import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { searchParams: { q?: string; category?: string; language?: string; sort?: string; page?: string } };
const PAGE_SIZE = 12;

type ArticleListItem = Prisma.ArticleGetPayload<{
  include: { author: { include: { profile: true } }; category: true };
}>;

export const metadata: Metadata = {
  title: "Search",
  description: "Search articles, authors, and topics on ThoughtBuilding.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: Props) {
  const t = await getTranslations("searchPage");
  const q = (searchParams.q || "").trim();
  const category = (searchParams.category || "").trim();
  const language = (searchParams.language || "").trim();
  const sort = (searchParams.sort || "latest").trim();
  const page = Math.max(1, parseInt(searchParams.page || "1", 10) || 1);

  const categories = await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }).catch(() => []);

  const where: Prisma.ArticleWhereInput | null = q
    ? {
        status: "PUBLISHED",
        ...(category ? { category: { slug: category } } : {}),
        ...(language === "EN" || language === "BN" ? { language: language as "EN" | "BN" } : {}),
        OR: [
          { title: { contains: q, mode: "insensitive" as const } },
          { subtitle: { contains: q, mode: "insensitive" as const } },
          { excerpt: { contains: q, mode: "insensitive" as const } },
          { contentText: { contains: q, mode: "insensitive" as const } },
          { author: { name: { contains: q, mode: "insensitive" as const } } },
          { author: { profile: { displayName: { contains: q, mode: "insensitive" as const } } } },
          { author: { profile: { username: { contains: q, mode: "insensitive" as const } } } },
          { tags: { some: { tag: { name: { contains: q, mode: "insensitive" as const } } } } },
        ],
      }
    : null;

  const orderBy =
    sort === "oldest"
      ? [{ publishedAt: "asc" as const }]
      : sort === "most_liked"
        ? [{ likes: { _count: "desc" as const } }, { publishedAt: "desc" as const }]
        : sort === "most_read"
          ? [{ views: { _count: "desc" as const } }, { publishedAt: "desc" as const }]
          : [{ publishedAt: "desc" as const }];

  const [total, articles] = where
    ? await Promise.all([
        prisma.article.count({ where }).catch(() => 0),
        prisma.article
          .findMany({
            where,
            orderBy,
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            include: { author: { include: { profile: true } }, category: true },
          })
          .catch(() => []),
      ])
    : [0, [] as ArticleListItem[]];

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (language) params.set("language", language);
    if (sort && sort !== "latest") params.set("sort", sort);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return `/search${qs ? `?${qs}` : ""}`;
  };

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em]">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t("description")}</p>
        <form className="mt-8 grid gap-3 md:grid-cols-[1fr_200px_160px_160px_auto]" action="/search">
          <Input name="q" defaultValue={q} placeholder={t("placeholder")} />
          <select name="category" defaultValue={category} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="">{t("allCategories")}</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select name="language" defaultValue={language} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="">{t("allLanguages")}</option>
            <option value="EN">{t("english")}</option>
            <option value="BN">{t("bengali")}</option>
          </select>
          <select name="sort" defaultValue={sort} className="flex h-10 w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm">
            <option value="latest">{t("latest")}</option>
            <option value="oldest">{t("oldest")}</option>
            <option value="most_liked">{t("mostLiked")}</option>
            <option value="most_read">{t("mostRead")}</option>
          </select>
          <Button type="submit">{t("submit")}</Button>
        </form>
      </div>

      <div className="mt-10">
        {q && <p className="mb-6 text-sm text-muted-foreground">{t("resultCount", { count: total, query: q })}</p>}
        <div className="space-y-0">
          {articles.map((article: any) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group block border-t border-border/70 py-7">
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{article.category?.name || t("articleFallback")}</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em] group-hover:text-primary transition-colors">{article.title}</h2>
              <p className="mt-3 max-w-3xl line-clamp-2 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                {article.author.profile?.displayName || article.author.name} · {article.publishedAt ? formatDate(article.publishedAt) : ""} · {article.language === "BN" ? "বাংলা" : "EN"}
              </p>
            </Link>
          ))}
        </div>
        {q && articles.length === 0 && <p className="border-t border-border/70 py-8 text-muted-foreground">{t("noResults")}</p>}
        {!q && <p className="border-t border-border/70 py-8 text-muted-foreground">{t("prompt")}</p>}
      </div>

      {q && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between border-t border-border/70 pt-6">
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
