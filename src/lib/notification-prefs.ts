import { prisma } from "@/lib/prisma";

export async function shouldNotify(userId: string, type: string) {
  const prefs = await prisma.notificationPreference.findUnique({ where: { userId } }).catch(() => null);
  if (!prefs) return true;
  if (["ARTICLE_APPROVED", "ARTICLE_REJECTED", "ARTICLE_CHANGES_REQUESTED"].includes(type)) return prefs.editorialEmails;
  if (["NEW_COMMENT", "COMMENT_REPLY"].includes(type)) return prefs.commentNotifications;
  if (["NEW_FOLLOWER", "FOLLOWED_AUTHOR_PUBLISHED", "ARTICLE_MILESTONE"].includes(type)) return prefs.followerNotifications;
  if (["SYSTEM_ANNOUNCEMENT", "CHALLENGE_UPDATE", "REPORT_UPDATE"].includes(type)) return prefs.systemNotifications;
  return true;
}
