import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function CategoryPage({ params }: Props) {
  const { slug } = params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { author: { include: { profile: true } } },
      },
    },
  }).catch(() => null);
  if (!category) notFound();

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 border-b border-border/80 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Category</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{category.name}</h1>
        {category.description && <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{category.description}</p>}
      </div>
      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {category.articles.map((article, idx) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group border-t border-foreground/15 pt-5">
            <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>{category.name}</span>
              <span>{String(idx + 1).padStart(2, "0")}</span>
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
        {category.articles.length === 0 && <p className="text-muted-foreground">No published articles in this category yet.</p>}
      </div>
    </main>
  );
}
