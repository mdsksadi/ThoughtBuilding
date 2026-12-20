"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validators/profile";
import { saveLocalImage } from "@/lib/uploads";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };

  const raw = {
    name: String(formData.get("name") || ""),
    username: String(formData.get("username") || ""),
    displayName: String(formData.get("displayName") || ""),
    penName: String(formData.get("penName") || ""),
    bio: String(formData.get("bio") || ""),
    profession: String(formData.get("profession") || ""),
    country: String(formData.get("country") || ""),
    websiteUrl: String(formData.get("websiteUrl") || ""),
    twitterUrl: String(formData.get("twitterUrl") || ""),
    linkedinUrl: String(formData.get("linkedinUrl") || ""),
    githubUrl: String(formData.get("githubUrl") || ""),
    image: String(formData.get("image") || ""),
    coverImage: String(formData.get("coverImage") || ""),
    isPublic: formData.get("isPublic") === "on" || formData.get("isPublic") === "true",
    showEmail: formData.get("showEmail") === "on" || formData.get("showEmail") === "true",
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid profile.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.profile.findUnique({ where: { username: data.username }, select: { userId: true } });
  if (existing && existing.userId !== session.user.id) {
    return { ok: false, error: "That username is already taken." };
  }

  try {
    const avatarFile = formData.get("avatarFile");
    const coverFile = formData.get("coverFile");
    const avatarPath = avatarFile instanceof File && avatarFile.size > 0 ? await saveLocalImage(avatarFile, "uploads/avatars") : null;
    const coverPath = coverFile instanceof File && coverFile.size > 0 ? await saveLocalImage(coverFile, "uploads/covers") : null;

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          name: data.name.trim(),
          image: avatarPath || data.image?.trim() || null,
        },
      });

      await tx.profile.upsert({
        where: { userId: session.user.id },
        update: {
          username: data.username.toLowerCase(),
          displayName: data.displayName?.trim() || data.name.trim(),
          penName: data.penName?.trim() || null,
          bio: data.bio?.trim() || null,
          profession: data.profession?.trim() || null,
          country: data.country?.trim() || null,
          websiteUrl: data.websiteUrl?.trim() || null,
          twitterUrl: data.twitterUrl?.trim() || null,
          linkedinUrl: data.linkedinUrl?.trim() || null,
          githubUrl: data.githubUrl?.trim() || null,
          coverImage: coverPath || data.coverImage?.trim() || null,
          isPublic: data.isPublic,
          showEmail: data.showEmail,
        },
        create: {
          userId: session.user.id,
          username: data.username.toLowerCase(),
          displayName: data.displayName?.trim() || data.name.trim(),
          penName: data.penName?.trim() || null,
          bio: data.bio?.trim() || null,
          profession: data.profession?.trim() || null,
          country: data.country?.trim() || null,
          websiteUrl: data.websiteUrl?.trim() || null,
          twitterUrl: data.twitterUrl?.trim() || null,
          linkedinUrl: data.linkedinUrl?.trim() || null,
          githubUrl: data.githubUrl?.trim() || null,
          coverImage: coverPath || data.coverImage?.trim() || null,
          isPublic: data.isPublic,
          showEmail: data.showEmail,
        },
      });
    });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not update profile." };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  revalidatePath(`/author/${data.username.toLowerCase()}`);
  return { ok: true, message: "Profile updated." };
}
