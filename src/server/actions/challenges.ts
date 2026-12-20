"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { slugifyText } from "@/lib/utils";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };
const createSchema = z.object({
  title: z.string().trim().min(4).max(120),
  slug: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().max(3000).optional().or(z.literal("")),
  theme: z.string().trim().max(160).optional().or(z.literal("")),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isActive: z.boolean().default(true),
});

export async function createChallenge(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  if (!canAdmin(session.user.roles)) return { ok: false, error: "Forbidden." };
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid challenge." };
  const d = parsed.data;
  const startDate = new Date(d.startDate);
  const endDate = new Date(d.endDate);
  if (!Number.isFinite(startDate.getTime()) || !Number.isFinite(endDate.getTime()) || endDate <= startDate) {
    return { ok: false, error: "End date must be after the start date." };
  }
  const slug = slugifyText(d.slug || d.title);
  if (!slug) return { ok: false, error: "Could not create a challenge slug." };
  try {
    await prisma.$transaction(async (tx) => {
      const challenge = await tx.writingChallenge.create({
        data: { title: d.title, slug, description: d.description || null, theme: d.theme || null, startDate, endDate, isActive: d.isActive, createdById: session.user.id },
        select: { id: true },
      });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: "challenge.create", targetType: "CHALLENGE", targetId: challenge.id, metadata: { slug } } });
    });
  } catch {
    return { ok: false, error: "Could not create challenge. The slug may already exist." };
  }
  revalidatePath("/admin/challenges");
  revalidatePath("/challenges");
  return { ok: true, message: "Challenge created." };
}

export async function submitToChallenge(challengeId: string, articleId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Sign in to submit an article." };
  const [challenge, article] = await Promise.all([
    prisma.writingChallenge.findUnique({ where: { id: challengeId }, select: { id: true, slug: true, isActive: true, startDate: true, endDate: true } }),
    prisma.article.findUnique({ where: { id: articleId }, select: { id: true, authorId: true, status: true } }),
  ]);
  const now = new Date();
  if (!challenge || !challenge.isActive || now < challenge.startDate || now > challenge.endDate) return { ok: false, error: "This challenge is not currently accepting submissions." };
  if (!article || article.authorId !== session.user.id || article.status !== "PUBLISHED") return { ok: false, error: "Choose one of your published articles." };
  try {
    await prisma.challengeSubmission.create({ data: { challengeId, articleId, userId: session.user.id } });
  } catch {
    return { ok: false, error: "This article has already been submitted to the challenge." };
  }
  revalidatePath("/challenges");
  revalidatePath(`/challenges/${challenge.slug}`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Article submitted to challenge." };
}
