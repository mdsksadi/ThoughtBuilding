"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { articleEditorSchema, reviewDecisionSchema } from "@/lib/validators/article";
import { computeReadingTime, excerptFromDoc, extractTextFromTiptap, makeSlug } from "@/lib/article";
import { canReview } from "@/lib/rbac";
import { shouldNotify } from "@/lib/notification-prefs";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

function normalizeTags(raw?: string | null) {
  if (!raw) return [];
  const items = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .map((t) => t.replace(/[^a-z0-9\-\s]/g, "").replace(/\s+/g, "-").slice(0, 40))
    .filter(Boolean);
  return Array.from(new Set(items)).slice(0, 10);
}

async function ensureUniqueSlug(base: string, excludeId?: string) {
  let slug = base;
  let i = 2;
  while (true) {
    const existing = await prisma.article.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${i++}`;
  }
}

async function getOwnedArticleOrFail(articleId: string, userId: string) {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article) throw new Error("Article not found.");
  if (article.authorId !== userId) throw new Error("You do not have access to this article.");
  return article;
}

export async function saveArticleDraft(input: unknown, articleId?: string): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };

  const parsed = articleEditorSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };
  const data = parsed.data;

  const contentText = extractTextFromTiptap(data.content);
  const readingTimeMin = computeReadingTime(data.content);
  const excerpt = data.excerpt?.trim() || excerptFromDoc(data.content);
  const tagSlugs = normalizeTags(data.tags);

  const tags = await Promise.all(
    tagSlugs.map((slug) =>
      prisma.tag.upsert({
        where: { slug },
        update: { name: slug },
        create: { name: slug, slug },
      }),
    ),
  );

  if (articleId) {
    const existing = await getOwnedArticleOrFail(articleId, session.user.id);
    if (["SUBMITTED", "UNDER_REVIEW"].includes(existing.status)) {
      return { ok: false, error: "This article is currently under review and cannot be edited." };
    }
    if (existing.status === "PUBLISHED") {
      return { ok: false, error: "Published articles cannot be edited directly in this version. Ask an editor to unpublish/archive it first." };
    }
    // DRAFT, CHANGES_REQUESTED, REJECTED, APPROVED can be edited; editing returns it to DRAFT.
    const nextStatus = "DRAFT";

    const updated = await prisma.article.update({
      where: { id: articleId },
      data: {
        title: data.title.trim(),
        subtitle: data.subtitle?.trim() || null,
        excerpt: excerpt || null,
        content: data.content as any,
        contentText,
        coverImage: data.coverImage?.trim() || null,
        categoryId: data.categoryId || null,
        language: data.language,
        readingTimeMin,
        seoTitle: data.seoTitle?.trim() || null,
        seoDescription: data.seoDescription?.trim() || null,
        status: nextStatus,
        tags: {
          deleteMany: {},
          create: tags.map((t) => ({ tagId: t.id })),
        },
        revisions: {
          create: {
            title: data.title.trim(),
            subtitle: data.subtitle?.trim() || null,
            content: data.content as any,
            excerpt: excerpt || null,
            coverImage: data.coverImage?.trim() || null,
            editorNote: "Draft saved",
            createdById: session.user.id,
          },
        },
      },
      select: { id: true },
    });

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/articles/${updated.id}/edit`);
    return { ok: true, message: "Draft saved.", data: { id: updated.id } };
  }

  const slug = await ensureUniqueSlug(makeSlug(data.title));
  const created = await prisma.article.create({
    data: {
      authorId: session.user.id,
      title: data.title.trim(),
      slug,
      subtitle: data.subtitle?.trim() || null,
      excerpt: excerpt || null,
      content: data.content as any,
      contentText,
      coverImage: data.coverImage?.trim() || null,
      categoryId: data.categoryId || null,
      language: data.language,
      readingTimeMin,
      seoTitle: data.seoTitle?.trim() || null,
      seoDescription: data.seoDescription?.trim() || null,
      status: "DRAFT",
      tags: { create: tags.map((t) => ({ tagId: t.id })) },
      revisions: {
        create: {
          title: data.title.trim(),
          subtitle: data.subtitle?.trim() || null,
          content: data.content as any,
          excerpt: excerpt || null,
          coverImage: data.coverImage?.trim() || null,
          editorNote: "Initial draft",
          createdById: session.user.id,
        },
      },
    },
    select: { id: true },
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Draft created.", data: { id: created.id } };
}

export async function submitArticleForReview(articleId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };

  const article = await getOwnedArticleOrFail(articleId, session.user.id);
  if (!["DRAFT", "CHANGES_REQUESTED", "REJECTED"].includes(article.status)) {
    return { ok: false, error: "Only drafts or returned articles can be submitted for review." };
  }

  await prisma.$transaction([
    prisma.article.update({
      where: { id: articleId },
      data: { status: "SUBMITTED", submittedAt: new Date() },
    }),
    prisma.editorialReview.create({
      data: {
        articleId,
        reviewerId: session.user.id, // author action recorded; admin review entries follow
        decision: "SUBMITTED",
        notes: "Submitted by author for editorial review.",
      },
    }),
  ]);

  // Notify moderators/admins (simple fan-out to all admin/moderator users)
  const reviewers = await prisma.user.findMany({
    where: { roles: { some: { role: { name: { in: ["ADMIN", "SUPER_ADMIN", "MODERATOR"] } } } }, status: "ACTIVE" },
    select: { id: true },
  });
  if (reviewers.length) {
    const rows = [] as Array<{userId:string;actorId:string;type:"SYSTEM_ANNOUNCEMENT";title:string;body:string;link:string}>;
    for (const r of reviewers) {
      if (await shouldNotify(r.id, "SYSTEM_ANNOUNCEMENT")) {
        rows.push({
          userId: r.id,
          actorId: session.user.id,
          type: "SYSTEM_ANNOUNCEMENT",
          title: "Article submitted for review",
          body: `"${article.title}" was submitted for review.`,
          link: `/admin/reviews/${articleId}`,
        });
      }
    }
    if (rows.length) await prisma.notification.createMany({ data: rows });
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin/reviews");
  revalidatePath(`/admin/reviews/${articleId}`);
  return { ok: true, message: "Article submitted for review." };
}

export async function reviewArticle(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  if (!canReview(session.user.roles)) return { ok: false, error: "Forbidden." };

  const parsed = reviewDecisionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };
  const { articleId, decision, notes } = parsed.data;

  const article = await prisma.article.findUnique({ where: { id: articleId }, include: { author: true } });
  if (!article) return { ok: false, error: "Article not found." };

  const statusMap = {
    UNDER_REVIEW: "UNDER_REVIEW",
    CHANGES_REQUESTED: "CHANGES_REQUESTED",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    PUBLISHED: "PUBLISHED",
  } as const;

  const nextStatus = statusMap[decision];
  const now = new Date();
  // EditorialDecision enum does not include PUBLISHED; publish is recorded as APPROVED.
  const reviewDecision = decision === "PUBLISHED" ? "APPROVED" : decision;

  await prisma.$transaction(async (tx) => {
    await tx.article.update({
      where: { id: articleId },
      data: {
        status: nextStatus,
        approvedAt: nextStatus === "APPROVED" || nextStatus === "PUBLISHED" ? (article.approvedAt ?? now) : article.approvedAt,
        publishedAt: nextStatus === "PUBLISHED" ? (article.publishedAt ?? now) : article.publishedAt,
      },
    });

    await tx.editorialReview.create({
      data: {
        articleId,
        reviewerId: session.user.id,
        decision: reviewDecision,
        notes: notes?.trim() || (decision === "PUBLISHED" ? "Approved and published." : null),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: session.user.id,
        action: `article.review.${decision.toLowerCase()}`,
        targetType: "ARTICLE",
        targetId: articleId,
        metadata: { previousStatus: article.status, nextStatus, notes: notes?.trim() || null },
      },
    });

    const notificationType =
      nextStatus === "PUBLISHED" || nextStatus === "APPROVED"
        ? "ARTICLE_APPROVED"
        : nextStatus === "REJECTED"
          ? "ARTICLE_REJECTED"
          : nextStatus === "CHANGES_REQUESTED"
            ? "ARTICLE_CHANGES_REQUESTED"
            : "SYSTEM_ANNOUNCEMENT";

    if (await shouldNotify(article.authorId, notificationType)) {
      await tx.notification.create({
        data: {
          userId: article.authorId,
          actorId: session.user.id,
          type: notificationType,
          title:
            nextStatus === "PUBLISHED"
              ? "Your article was published"
              : nextStatus === "APPROVED"
                ? "Your article was approved"
                : nextStatus === "REJECTED"
                  ? "Your article was rejected"
                  : nextStatus === "CHANGES_REQUESTED"
                    ? "Changes requested for your article"
                    : "Your article is under review",
          body: notes?.trim() || `Status updated to ${nextStatus.replace(/_/g, " ").toLowerCase()}.`,
          link: nextStatus === "PUBLISHED" ? `/article/${article.slug}` : `/dashboard/articles/${article.id}/edit`,
        },
      });
    }

    if (nextStatus === "PUBLISHED") {
      const followers = await tx.follow.findMany({
        where: { followingId: article.authorId },
        select: { followerId: true },
      });
      const followerNotifications = [];
      for (const follower of followers) {
        if (await shouldNotify(follower.followerId, "FOLLOWED_AUTHOR_PUBLISHED")) {
          followerNotifications.push({
            userId: follower.followerId,
            actorId: session.user.id,
            type: "FOLLOWED_AUTHOR_PUBLISHED" as const,
            title: "An author you follow published an article",
            body: article.title,
            link: `/article/${article.slug}`,
          });
        }
      }
      if (followerNotifications.length) {
        await tx.notification.createMany({ data: followerNotifications });
      }
    }
  });

  revalidatePath("/admin");
  revalidatePath("/admin/reviews");
  revalidatePath(`/admin/reviews/${articleId}`);
  revalidatePath("/dashboard");
  if (nextStatus === "PUBLISHED") revalidatePath("/dashboard/notifications");
  revalidatePath("/explore");
  revalidatePath(`/article/${article.slug}`);
  return { ok: true, message: "Review decision saved." };
}

export async function deleteOwnDraft(articleId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  const article = await getOwnedArticleOrFail(articleId, session.user.id);
  if (article.status === "PUBLISHED") return { ok: false, error: "Published articles cannot be deleted from here." };

  await prisma.article.delete({ where: { id: articleId } });
  revalidatePath("/dashboard");
  return { ok: true, message: "Draft deleted." };
}

export async function createAndEditAction(formData: FormData) {
  // not used; kept out intentionally
  void formData;
  redirect("/dashboard");
}
