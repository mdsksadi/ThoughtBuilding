import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Category</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">{category.name}</h1>
        {category.description && <p className="mt-3 text-muted-foreground">{category.description}</p>}
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {category.articles.map((article) => (
          <Link key={article.id} href={`/article/${article.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle className="font-serif text-2xl leading-snug">{article.title}</CardTitle>
                <CardDescription className="line-clamp-2">{article.subtitle || article.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {article.author.profile?.displayName || article.author.name} · {article.publishedAt ? formatDate(article.publishedAt) : ""}
              </CardContent>
            </Card>
          </Link>
        ))}
        {category.articles.length === 0 && <p className="text-muted-foreground">No published articles in this category yet.</p>}
      </div>
    </main>
  );
}
