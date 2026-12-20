"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { shouldNotify } from "@/lib/notification-prefs";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user;
}

export async function toggleBookmark(articleId: string): Promise<ActionResult<{ bookmarked: boolean }>> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Please sign in to bookmark articles." };

  const article = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true, slug: true, status: true } });
  if (!article || article.status !== "PUBLISHED") return { ok: false, error: "Article not found." };

  const existing = await prisma.bookmark.findUnique({
    where: { articleId_userId: { articleId, userId: user.id } },
    select: { id: true },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    revalidatePath(`/article/${article.slug}`);
    revalidatePath("/dashboard/bookmarks");
    return { ok: true, data: { bookmarked: false }, message: "Bookmark removed." };
  }

  await prisma.bookmark.create({ data: { articleId, userId: user.id } });
  revalidatePath(`/article/${article.slug}`);
  revalidatePath("/dashboard/bookmarks");
  return { ok: true, data: { bookmarked: true }, message: "Bookmarked." };
}

export async function toggleLike(articleId: string): Promise<ActionResult<{ liked: boolean; count: number }>> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Please sign in to like articles." };

  const article = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true, slug: true, status: true, authorId: true, title: true } });
  if (!article || article.status !== "PUBLISHED") return { ok: false, error: "Article not found." };

  const existing = await prisma.like.findUnique({
    where: { articleId_userId: { articleId, userId: user.id } },
    select: { id: true },
  });

  let liked = false;
  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { articleId, userId: user.id } });
    liked = true;
    if (article.authorId !== user.id && (await shouldNotify(article.authorId, "ARTICLE_MILESTONE"))) {
      await prisma.notification.create({
        data: {
          userId: article.authorId,
          actorId: user.id,
          type: "ARTICLE_MILESTONE",
          title: "Someone liked your article",
          body: `"${article.title}" received a new like.`,
          link: `/article/${article.slug}`,
        },
      }).catch(() => null);
    }
  }

  const count = await prisma.like.count({ where: { articleId } });
  revalidatePath(`/article/${article.slug}`);
  return { ok: true, data: { liked, count } };
}

export async function toggleFollow(targetUserId: string): Promise<ActionResult<{ following: boolean }>> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Please sign in to follow authors." };
  if (user.id === targetUserId) return { ok: false, error: "You cannot follow yourself." };

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, profile: { select: { username: true } } },
  });
  if (!target) return { ok: false, error: "User not found." };

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: user.id, followingId: targetUserId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
    if (target.profile?.username) revalidatePath(`/author/${target.profile.username}`);
    revalidatePath("/dashboard/following");
    return { ok: true, data: { following: false }, message: "Unfollowed." };
  }

  await prisma.follow.create({ data: { followerId: user.id, followingId: targetUserId } });
  if (await shouldNotify(targetUserId, "NEW_FOLLOWER")) {
  await prisma.notification.create({
    data: {
      userId: targetUserId,
      actorId: user.id,
      type: "NEW_FOLLOWER",
      title: "New follower",
      body: `${user.name || "Someone"} started following you.`,
      link: target.profile?.username ? `/author/${target.profile.username}` : "/dashboard",
    },
  }).catch(() => null);
  }

  if (target.profile?.username) revalidatePath(`/author/${target.profile.username}`);
  revalidatePath("/dashboard/following");
  return { ok: true, data: { following: true }, message: "Following." };
}

export async function markNotificationRead(notificationId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  const n = await prisma.notification.findUnique({ where: { id: notificationId }, select: { userId: true } });
  if (!n || n.userId !== user.id) return { ok: false, error: "Notification not found." };
  await prisma.notification.update({ where: { id: notificationId }, data: { isRead: true } });
  revalidatePath("/dashboard/notifications");
  return { ok: true };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });
  revalidatePath("/dashboard/notifications");
  return { ok: true };
}

const readingListSchema = z.object({
  name: z.string().min(2).max(80),
  isPrivate: z.boolean().optional(),
});

export async function createReadingList(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  const parsed = readingListSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };

  try {
    const list = await prisma.readingList.create({
      data: {
        userId: user.id,
        name: parsed.data.name.trim(),
        isPrivate: parsed.data.isPrivate ?? true,
      },
      select: { id: true },
    });
    revalidatePath("/dashboard/reading-lists");
    return { ok: true, data: { id: list.id }, message: "Reading list created." };
  } catch {
    return { ok: false, error: "Could not create list. Name may already exist." };
  }
}

export async function addToReadingList(readingListId: string, articleId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  const list = await prisma.readingList.findUnique({ where: { id: readingListId }, select: { userId: true } });
  if (!list || list.userId !== user.id) return { ok: false, error: "Reading list not found." };
  await prisma.readingListItem.upsert({
    where: { readingListId_articleId: { readingListId, articleId } },
    update: {},
    create: { readingListId, articleId },
  });
  revalidatePath("/dashboard/reading-lists");
  return { ok: true, message: "Added to reading list." };
}

export async function removeFromReadingList(readingListId: string, articleId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  const list = await prisma.readingList.findUnique({ where: { id: readingListId }, select: { userId: true } });
  if (!list || list.userId !== user.id) return { ok: false, error: "Reading list not found." };
  await prisma.readingListItem.deleteMany({ where: { readingListId, articleId } });
  revalidatePath("/dashboard/reading-lists");
  return { ok: true, message: "Removed from reading list." };
}

export async function deleteReadingList(readingListId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Unauthorized." };
  const list = await prisma.readingList.findUnique({ where: { id: readingListId }, select: { userId: true } });
  if (!list || list.userId !== user.id) return { ok: false, error: "Reading list not found." };
  await prisma.readingList.delete({ where: { id: readingListId } });
  revalidatePath("/dashboard/reading-lists");
  return { ok: true, message: "Reading list deleted." };
}
