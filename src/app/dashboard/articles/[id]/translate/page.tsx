import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TranslationEditorForm } from "@/components/editor/translation-editor-form";

type Props = { params: { id: string }; searchParams: { language?: string } };
export const dynamic = "force-dynamic";

export default async function TranslateArticlePage({ params, searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect(`/auth/sign-in?callbackUrl=/dashboard/articles/${params.id}/translate`);
  const article = await prisma.article.findUnique({
    where: { id: params.id },
    include: { translationEntries: true },
  });
  if (!article) notFound();
  if (article.authorId !== session.user.id) redirect("/dashboard");
  if (article.status !== "PUBLISHED") redirect(`/dashboard/articles/${article.id}/edit`);
  const language = searchParams.language === "EN" || searchParams.language === "BN" ? searchParams.language : article.language === "EN" ? "BN" : "EN";
  if (language === article.language) redirect(`/dashboard/articles/${article.id}/translate?language=${article.language === "EN" ? "BN" : "EN"}`);
  const translation = article.translationEntries.find((entry) => entry.language === language);

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">← Dashboard</Link>
    <Card className="mt-5"><CardHeader><CardTitle className="font-serif text-3xl">Translate article</CardTitle><CardDescription>Original: “{article.title}” · Target language: {language === "BN" ? "বাংলা" : "English"}</CardDescription></CardHeader><CardContent><TranslationEditorForm articleId={article.id} language={language} initial={{ title: translation?.title || "", subtitle: translation?.subtitle || "", excerpt: translation?.excerpt || "", content: translation?.content || { type: "doc", content: [{ type: "paragraph" }] }, status: translation?.status || "DRAFT" }} /></CardContent></Card>
  </main>;
}
