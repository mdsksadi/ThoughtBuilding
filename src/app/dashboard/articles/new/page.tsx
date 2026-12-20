import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArticleEditorForm } from "@/components/editor/article-editor-form";
import { CoverUploadForm } from "@/components/dashboard/cover-upload-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/sign-in?callbackUrl=/dashboard/articles/new");

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Cover image upload (local)</CardTitle>
          <CardDescription>Upload a local cover image, then paste the returned path into the cover field.</CardDescription>
        </CardHeader>
        <CardContent><CoverUploadForm /></CardContent>
      </Card>
      <ArticleEditorForm categories={categories} />
    </main>
  );
}
