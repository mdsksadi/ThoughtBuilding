"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canReview } from "@/lib/rbac";
import { computeReadingTime, excerptFromDoc, extractTextFromTiptap } from "@/lib/article";

export type TranslationResult = { ok: true; message: string } | { ok: false; error: string };
const translationSchema = z.object({
  title: z.string().trim().min(5).max(180),
  subtitle: z.string().trim().max(280).optional().or(z.literal("")),
  excerpt: z.string().trim().max(500).optional().or(z.literal("")),
  language: z.enum(["EN", "BN"]),
  content: z.object({ type: z.literal("doc"), content: z.array(z.any()).optional() }),
});

export async function saveArticleTranslation(articleId: string, input: unknown): Promise<TranslationResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  const parsed = translationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid translation." };
  const original = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true, authorId: true, language: true, status: true } });
  if (!original || original.authorId !== session.user.id) return { ok: false, error: "Article not found or not yours." };
  if (original.status !== "PUBLISHED") return { ok: false, error: "Only published articles can have translations." };
  if (parsed.data.language === original.language) return { ok: false, error: "Choose the other language from the original article." };
  const contentText = extractTextFromTiptap(parsed.data.content);
  const readingTimeMin = computeReadingTime(parsed.data.content);
  try {
    await prisma.articleTranslation.upsert({
      where: { articleId_language: { articleId, language: parsed.data.language } },
      update: {
        title: parsed.data.title, subtitle: parsed.data.subtitle || null,
        excerpt: parsed.data.excerpt || excerptFromDoc(parsed.data.content),
        content: parsed.data.content, contentText, readingTimeMin, status: "DRAFT", isAuthorApproved: false, publishedAt: null,
      },
      create: {
        articleId, language: parsed.data.language, title: parsed.data.title,
        subtitle: parsed.data.subtitle || null, excerpt: parsed.data.excerpt || excerptFromDoc(parsed.data.content),
        content: parsed.data.content, contentText, readingTimeMin, status: "DRAFT",
      },
    });
  } catch {
    return { ok: false, error: "Could not save translation." };
  }
  revalidatePath(`/dashboard/articles/${articleId}/translate`);
  return { ok: true, message: "Translation draft saved." };
}

export async function submitArticleTranslation(articleId: string, language: "EN" | "BN"): Promise<TranslationResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  const original = await prisma.article.findUnique({ where: { id: articleId }, select: { authorId: true, language: true, status: true } });
  if (!original || original.authorId !== session.user.id || original.status !== "PUBLISHED") return { ok: false, error: "Published article not found." };
  if (language === original.language) return { ok: false, error: "Translation language must differ from the original." };
  const translation = await prisma.articleTranslation.findUnique({ where: { articleId_language: { articleId, language } } });
  if (!translation || translation.title.length < 5 || extractTextFromTiptap(translation.content).trim().length < 20) return { ok: false, error: "Save a complete translation before submitting." };
  if (translation.status === "SUBMITTED") return { ok: false, error: "Translation is already awaiting review." };
  await prisma.articleTranslation.update({ where: { id: translation.id }, data: { status: "SUBMITTED", isAuthorApproved: true } });
  const reviewers = await prisma.user.findMany({ where: { status: "ACTIVE", roles: { some: { role: { name: { in: ["MODERATOR", "ADMIN", "SUPER_ADMIN"] } } } } }, select: { id: true } });
  if (reviewers.length) await prisma.notification.createMany({ data: reviewers.map((reviewer) => ({ userId: reviewer.id, actorId: session.user.id, type: "SYSTEM_ANNOUNCEMENT" as const, title: "Article translation submitted", body: `A ${language} translation was submitted for review.`, link: "/admin/translations" })) });
  revalidatePath("/admin/translations");
  return { ok: true, message: "Translation submitted for editorial review." };
}

export async function reviewArticleTranslation(translationId: string, decision: "PUBLISHED" | "CHANGES_REQUESTED" | "REJECTED"): Promise<TranslationResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  if (!canReview(session.user.roles)) return { ok: false, error: "Forbidden." };
  const translation = await prisma.articleTranslation.findUnique({ where: { id: translationId }, include: { article: { select: { id: true, slug: true, authorId: true } } } });
  if (!translation) return { ok: false, error: "Translation not found." };
  const status = decision;
  const now = new Date();
  await prisma.$transaction([
    prisma.articleTranslation.update({ where: { id: translationId }, data: { status, publishedAt: status === "PUBLISHED" ? now : null } }),
    prisma.auditLog.create({ data: { actorId: session.user.id, action: `translation.review.${decision.toLowerCase()}`, targetType: "ARTICLE_TRANSLATION", targetId: translationId, metadata: { articleId: translation.article.id, language: translation.language } } }),
    prisma.notification.create({ data: { userId: translation.article.authorId, actorId: session.user.id, type: status === "PUBLISHED" ? "ARTICLE_APPROVED" : status === "REJECTED" ? "ARTICLE_REJECTED" : "ARTICLE_CHANGES_REQUESTED", title: status === "PUBLISHED" ? "Your translation was published" : status === "REJECTED" ? "Your translation was rejected" : "Changes requested for your translation", body: translation.title, link: `/dashboard/articles/${translation.article.id}/translate?language=${translation.language}` } }),
  ]);
  revalidatePath("/admin/translations");
  revalidatePath(`/article/${translation.article.slug}`);
  revalidatePath(`/dashboard/articles/${translation.article.id}/translate`);
  return { ok: true, message: status === "PUBLISHED" ? "Translation published." : status === "REJECTED" ? "Translation rejected." : "Changes requested." };
}
