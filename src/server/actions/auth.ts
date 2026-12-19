"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/validators/auth";
import { slugifyText } from "@/lib/utils";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export async function registerUser(input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };
  }

  const { name, email, password, username } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = slugifyText(username).replace(/-/g, "_");

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: normalizedEmail }, { profile: { username: normalizedUsername } }] },
    select: { id: true, email: true },
  });
  if (existing) {
    return { ok: false, error: "An account with this email or username already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const roles = await prisma.role.findMany({ where: { name: { in: ["READER", "AUTHOR"] } } });

  await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      passwordHash,
      // Local-dev: auto-verify to keep the core flow runnable without SMTP.
      // Production should require email verification.
      emailVerified: new Date(),
      status: "ACTIVE",
      profile: {
        create: {
          username: normalizedUsername,
          displayName: name,
          isPublic: true,
        },
      },
      roles: {
        create: roles.map((r) => ({ roleId: r.id })),
      },
    },
  });

  return { ok: true, message: "Account created. You can sign in now." };
}

export async function signInWithCredentials(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, error: "Invalid email or password." };
    }
    // Next.js redirect throws; rethrow so it works
    throw error;
  }
}
