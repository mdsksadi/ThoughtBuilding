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
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <article>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {article.category && <Badge variant="secondary">{article.category.name}</Badge>}
          <span className="text-xs text-muted-foreground">{article.language === "BN" ? "বাংলা" : "English"}</span>
        </div>
        <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
        {article.subtitle && <p className="mt-4 text-xl leading-8 text-muted-foreground">{article.subtitle}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-y py-4 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{article.author.profile?.displayName || article.author.name}</span>
          <span>•</span>
          <span>{article.publishedAt ? formatDate(article.publishedAt) : ""}</span>
          <span>•</span>
          <span>{article.readingTimeMin} min read</span>
        </div>

        <div className="mt-8">
          {article.excerpt && <p className="mb-6 text-lg leading-8 text-muted-foreground">{article.excerpt}</p>}
          <RichContent doc={article.content} />
          {!article.content && article.contentText && <p className="prose-article">{article.contentText}</p>}
        </div>

        {article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 border-t pt-6">
            {article.tags.map((t) => (
              <Badge key={t.tagId} variant="outline">#{t.tag.name}</Badge>
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
