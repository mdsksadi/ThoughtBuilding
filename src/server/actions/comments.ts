"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canModerate } from "@/lib/rbac";
import { commentSchema } from "@/lib/validators/comment";
import { shouldNotify } from "@/lib/notification-prefs";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

export async function createComment(input: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in to comment." };

  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid comment." };
  const { articleId, parentId, body } = parsed.data;

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { id: true, slug: true, status: true, authorId: true, title: true },
  });
  if (!article || article.status !== "PUBLISHED") return { ok: false, error: "Article not found." };

  let parent: { id: string; userId: string; articleId: string; isDeleted: boolean; isHidden: boolean } | null = null;
  if (parentId) {
    parent = await prisma.comment.findUnique({
      where: { id: parentId },
      select: { id: true, userId: true, articleId: true, isDeleted: true, isHidden: true },
    });
    if (!parent || parent.articleId !== articleId || parent.isDeleted || parent.isHidden) {
      return { ok: false, error: "Original comment not found." };
    }
  }

  const comment = await prisma.comment.create({
    data: {
      articleId,
      userId: session.user.id,
      parentId: parent?.id ?? null,
      body: body.trim(),
    },
    select: { id: true },
  });

  const actorName = session.user.name || "Someone";
  const notifications: Array<{ userId: string; type: "NEW_COMMENT" | "COMMENT_REPLY"; title: string; body: string; link: string }> = [];

  if (article.authorId !== session.user.id) {
    notifications.push({
      userId: article.authorId,
      type: "NEW_COMMENT",
      title: "New comment on your article",
      body: `${actorName} commented on "${article.title}".`,
      link: `/article/${article.slug}#comments`,
    });
  }

  if (parent && parent.userId !== session.user.id && parent.userId !== article.authorId) {
    notifications.push({
      userId: parent.userId,
      type: "COMMENT_REPLY",
      title: "New reply to your comment",
      body: `${actorName} replied to your comment on "${article.title}".`,
      link: `/article/${article.slug}#comments`,
    });
  }

  if (notifications.length) {
    const filtered = [] as typeof notifications;
    for (const n of notifications) {
      if (await shouldNotify(n.userId, n.type)) filtered.push(n);
    }
    if (filtered.length) {
      await prisma.notification.createMany({
        data: filtered.map((n) => ({ ...n, actorId: session.user.id })),
      }).catch(() => null);
    }
  }

  revalidatePath(`/article/${article.slug}`);
  revalidatePath("/dashboard");
  return { ok: true, message: parent ? "Reply posted." : "Comment posted.", data: { id: comment.id } };
}

export async function deleteComment(commentId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { article: { select: { slug: true } } },
  });
  if (!comment) return { ok: false, error: "Comment not found." };

  const isOwner = comment.userId === session.user.id;
  const isStaff = canModerate(session.user.roles);
  if (!isOwner && !isStaff) return { ok: false, error: "You cannot delete this comment." };

  try {
    await prisma.$transaction(async (tx) => {
      await tx.comment.update({
        where: { id: commentId },
        data: { isDeleted: true, body: "[deleted]" },
      });
      if (isStaff) {
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "comment.delete",
            targetType: "COMMENT",
            targetId: commentId,
            metadata: { articleId: comment.articleId, ownerDeleted: isOwner },
          },
        });
      }
    });
  } catch {
    return { ok: false, error: "Could not delete comment." };
  }

  revalidatePath(`/article/${comment.article.slug}`);
  return { ok: true, message: "Comment deleted." };
}
