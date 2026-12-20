import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArticleEditorForm } from "@/components/editor/article-editor-form";
import { CoverUploadForm } from "@/components/dashboard/cover-upload-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RevisionHistory } from "@/components/dashboard/revision-history";

export const dynamic = "force-dynamic";
type Props = { params: { id: string } };

export default async function EditArticlePage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect(`/auth/sign-in?callbackUrl=/dashboard/articles/${params.id}/edit`);

  const [article, categories] = await Promise.all([
    prisma.article.findUnique({
      where: { id: params.id },
      include: {
        tags: { include: { tag: true } },
        revisions: { orderBy: { createdAt: "desc" }, take: 10, select: { id: true, title: true, subtitle: true, excerpt: true, content: true, editorNote: true, createdAt: true } },
      },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!article) notFound();
  if (article.authorId !== session.user.id) redirect("/dashboard");

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Cover image upload (local)</CardTitle>
          <CardDescription>Upload a local cover image, then paste the returned path into the cover field.</CardDescription>
        </CardHeader>
        <CardContent><CoverUploadForm /></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revision history</CardTitle>
          <CardDescription>Compare saved article snapshots with the current draft.</CardDescription>
        </CardHeader>
        <CardContent>
          <RevisionHistory
            revisions={article.revisions}
            current={{ title: article.title, subtitle: article.subtitle, excerpt: article.excerpt, content: article.content }}
          />
        </CardContent>
      </Card>

      <ArticleEditorForm
        categories={categories}
        initial={{
          id: article.id,
          title: article.title,
          subtitle: article.subtitle || "",
          excerpt: article.excerpt || "",
          categoryId: article.categoryId || "",
          language: article.language,
          tags: article.tags.map((t) => t.tag.slug).join(", "),
          coverImage: article.coverImage || "",
          seoTitle: article.seoTitle || "",
          seoDescription: article.seoDescription || "",
          content: article.content,
          status: article.status,
        }}
      />
    </main>
  );
}
