"use server";

import crypto from "crypto";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function recordArticleView(articleId: string) {
  try {
    const session = await auth().catch(() => null);
    const userId = session?.user?.id ?? null;
    const day = new Date().toISOString().slice(0, 10);
    const viewerHash = crypto
      .createHash("sha256")
      .update(`${userId || "anon"}:${day}:${articleId}`)
      .digest("hex");

    const existing = await prisma.articleView.findFirst({
      where: { articleId, viewerHash, createdAt: { gte: new Date(`${day}T00:00:00.000Z`) } },
      select: { id: true },
    });
    if (existing) return { ok: true as const };

    await prisma.articleView.create({
      data: { articleId, viewerHash, userId },
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}
