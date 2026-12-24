import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { absoluteUrl } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string }; searchParams?: { page?: string } };
const PAGE_SIZE = 12;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await prisma.category.findUnique({ where: { slug: params.slug } }).catch(() => null);
  if (!category) return { title: "Category not found" };
  const url = absoluteUrl(`/category/${category.slug}`);
  const description = category.description || `Read ${category.name} articles on ThoughtBuilding.`;
  return {
    title: `${category.name} articles`,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${category.name} | ThoughtBuilding`, description, url, type: "website" },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const t = await getTranslations("browse");
  const { slug } = params;
  const page = Math.max(1, parseInt(searchParams?.page || "1", 10) || 1);
  const category = await prisma.category.findUnique({ where: { slug } }).catch(() => null);
  if (!category) notFound();

  const where = { status: "PUBLISHED" as const, categoryId: category.id };
  const [total, articles] = await Promise.all([
    prisma.article.count({ where }).catch(() => 0),
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { author: { include: { profile: true } } },
    }).catch(() => []),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("categoryEyebrow")}</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{category.name}</h1>
        {category.description && <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{category.description}</p>}
        <p className="mt-5 text-sm text-muted-foreground">{t("publishedCount", { count: total })}</p>
      </div>
      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {articles.map((article, idx) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
            <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>{category.name}</span>
              <span>{String((page - 1) * PAGE_SIZE + idx + 1).padStart(2, "0")}</span>
            </div>
            <h2 className="mt-5 font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.02em] group-hover:text-primary transition-colors">{article.title}</h2>
            <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted-foreground">{article.subtitle || article.excerpt}</p>
            <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="text-foreground/80">{article.author.profile?.displayName || article.author.name}</span>
              <span className="h-3 w-px bg-border" />
              <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
            </div>
          </Link>
        ))}
        {articles.length === 0 && <p className="text-muted-foreground">{t("categoryEmpty")}</p>}
      </div>
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-between border-t border-border/70 pt-6">
          <Button variant="outline" asChild>
              <Link href={`/category/${slug}?page=${page - 1}`} aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>{t("previous")}</Link>
          </Button>
            <p className="text-sm text-muted-foreground">{t("page", { page, total: totalPages })}</p>
          <Button variant="outline" asChild>
              <Link href={`/category/${slug}?page=${page + 1}`} aria-disabled={page >= totalPages} className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>{t("next")}</Link>
          </Button>
        </div>
      )}
    </main>
  );
}
