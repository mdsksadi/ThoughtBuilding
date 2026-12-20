"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canModerate } from "@/lib/rbac";
import { createReportSchema } from "@/lib/validators/report";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

export async function submitReport(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in to report content." };

  const parsed = createReportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid report." };
  const d = parsed.data;

  const data = {
    reporterId: session.user.id,
    targetType: d.targetType,
    reason: d.reason.trim(),
    details: d.details?.trim() || null,
    articleId: d.targetType === "ARTICLE" ? d.articleId || null : null,
    commentId: d.targetType === "COMMENT" ? d.commentId || null : null,
    targetUserId: d.targetType === "USER" ? d.targetUserId || null : null,
  };

  if (d.targetType === "ARTICLE") {
    if (!data.articleId) return { ok: false, error: "Missing article." };
    const article = await prisma.article.findUnique({ where: { id: data.articleId }, select: { id: true, status: true } });
    if (!article || article.status !== "PUBLISHED") return { ok: false, error: "Article not found." };
  }
  if (d.targetType === "COMMENT") {
    if (!data.commentId) return { ok: false, error: "Missing comment." };
    const comment = await prisma.comment.findUnique({ where: { id: data.commentId }, select: { id: true } });
    if (!comment) return { ok: false, error: "Comment not found." };
  }
  if (d.targetType === "USER") {
    if (!data.targetUserId) return { ok: false, error: "Missing user." };
    if (data.targetUserId === session.user.id) return { ok: false, error: "You cannot report yourself." };
  }

  await prisma.report.create({ data });
  revalidatePath("/admin/reports");
  return { ok: true, message: "Report submitted. Thank you." };
}

export async function setCommentHidden(commentId: string, hidden: boolean): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  if (!canModerate(session.user.roles)) return { ok: false, error: "Forbidden." };

  const comment = await prisma.comment.findUnique({ where: { id: commentId }, include: { article: { select: { slug: true } } } });
  if (!comment) return { ok: false, error: "Comment not found." };

  try {
    await prisma.$transaction(async (tx) => {
      await tx.comment.update({ where: { id: commentId }, data: { isHidden: hidden } });
      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: hidden ? "comment.hide" : "comment.unhide",
          targetType: "COMMENT",
          targetId: commentId,
          metadata: { articleId: comment.articleId },
        },
      });
    });
  } catch {
    return { ok: false, error: "Could not update comment visibility." };
  }

  revalidatePath(`/article/${comment.article.slug}`);
  revalidatePath("/admin/reports");
  return { ok: true, message: hidden ? "Comment hidden." : "Comment unhidden." };
}
