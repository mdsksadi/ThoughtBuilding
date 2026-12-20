"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

function asBool(value: FormDataEntryValue | null) {
  return value === "on" || value === "true";
}

export async function updateNotificationPreferences(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };

  const data = {
    editorialEmails: asBool(formData.get("editorialEmails")),
    commentNotifications: asBool(formData.get("commentNotifications")),
    followerNotifications: asBool(formData.get("followerNotifications")),
    systemNotifications: asBool(formData.get("systemNotifications")),
  };

  await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    update: data,
    create: { userId: session.user.id, ...data },
  }).catch(async () => {
    // If migration hasn't been applied yet in local dev, fail gracefully.
    throw new Error("Notification preferences table is unavailable. Run Prisma migrations.");
  });

  revalidatePath("/dashboard/notifications");
  return { ok: true, message: "Notification preferences saved." };
}

export async function getNotificationPreferences() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.notificationPreference.findUnique({ where: { userId: session.user.id } }).catch(() => null);
}
