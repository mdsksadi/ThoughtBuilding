import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArticleEditorForm } from "@/components/editor/article-editor-form";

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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ArticleEditorForm categories={categories} />
    </main>
  );
}
