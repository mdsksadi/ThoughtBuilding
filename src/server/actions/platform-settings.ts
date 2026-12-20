"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";

export type SettingsResult = { ok: true; message: string } | { ok: false; error: string };

const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80),
  siteTagline: z.string().trim().max(180),
  defaultLocale: z.enum(["en", "bn"]),
  editorial: z.number().min(0).max(1),
  engagement: z.number().min(0).max(1),
  readership: z.number().min(0).max(1),
  consistency: z.number().min(0).max(1),
  community: z.number().min(0).max(1),
});

export async function savePlatformSettings(input: unknown): Promise<SettingsResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  if (!canAdmin(session.user.roles)) return { ok: false, error: "Forbidden." };
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  const values = parsed.data;
  const sum = values.editorial + values.engagement + values.readership + values.consistency + values.community;
  if (Math.abs(sum - 1) > 0.001) return { ok: false, error: `Ranking weights must add up to 1. Current total: ${sum.toFixed(3)}.` };

  try {
    await prisma.$transaction([
      prisma.platformSettings.upsert({
        where: { key: "site.general" },
        update: { value: { siteName: values.siteName, siteTagline: values.siteTagline, defaultLocale: values.defaultLocale, supportedLocales: ["en", "bn"] }, updatedBy: session.user.id },
        create: { key: "site.general", value: { siteName: values.siteName, siteTagline: values.siteTagline, defaultLocale: values.defaultLocale, supportedLocales: ["en", "bn"] }, updatedBy: session.user.id },
      }),
      prisma.platformSettings.upsert({
        where: { key: "ranking.weights" },
        update: { value: { editorial: values.editorial, engagement: values.engagement, readership: values.readership, consistency: values.consistency, community: values.community }, updatedBy: session.user.id },
        create: { key: "ranking.weights", value: { editorial: values.editorial, engagement: values.engagement, readership: values.readership, consistency: values.consistency, community: values.community }, updatedBy: session.user.id },
      }),
      prisma.auditLog.create({
        data: { actorId: session.user.id, action: "platform.settings.update", targetType: "PLATFORM_SETTINGS", metadata: { siteName: values.siteName, defaultLocale: values.defaultLocale, weights: { editorial: values.editorial, engagement: values.engagement, readership: values.readership, consistency: values.consistency, community: values.community } } },
      }),
    ]);
  } catch {
    return { ok: false, error: "Could not save platform settings." };
  }
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/explore");
  return { ok: true, message: "Platform settings saved." };
}
