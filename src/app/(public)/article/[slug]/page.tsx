import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { RichContent } from "@/components/articles/rich-content";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function ArticlePage({ params }: Props) {
  const { slug } = params;
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      author: { include: { profile: true } },
      category: true,
      tags: { include: { tag: true } },
    },
  }).catch(() => null);

  if (!article || article.status !== "PUBLISHED") notFound();

  return (
    <main className="bg-background">
      <article className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-4xl border-b border-border/80 pb-10">
          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {article.category && <span className="text-foreground/75">{article.category.name}</span>}
            <span className="h-px w-4 bg-border" />
            <span>{article.language === "BN" ? "বাংলা" : "English"}</span>
          </div>
          <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl">{article.title}</h1>
          {article.subtitle && <p className="mt-6 max-w-3xl text-xl leading-9 text-muted-foreground">{article.subtitle}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{article.author.profile?.displayName || article.author.name}</span>
            <span className="h-3 w-px bg-border" />
            <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
            <span className="h-3 w-px bg-border" />
            <span>{article.readingTimeMin} min read</span>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          {article.excerpt && <p className="mb-8 font-serif text-[1.6rem] leading-[1.55] tracking-[-0.01em] text-foreground/85">{article.excerpt}</p>}
          <RichContent doc={article.content} />
          {!article.content && article.contentText && <p className="prose-article">{article.contentText}</p>}
        </div>

        {article.tags.length > 0 && (
          <div className="mx-auto mt-12 flex max-w-3xl flex-wrap gap-2 border-t border-border/70 pt-6">
            {article.tags.map((t) => (
              <Badge key={t.tagId} variant="outline">#{t.tag.name}</Badge>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
