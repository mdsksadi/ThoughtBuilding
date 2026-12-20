"use server";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/validators/auth";
import { slugifyText } from "@/lib/utils";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { sendAccountLinkEmail } from "@/lib/email";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

function authBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000";
}

async function issueToken(identifier: string, type: "email-verification" | "password-reset") {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const token = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expires = new Date(Date.now() + (type === "email-verification" ? 24 : 1) * 60 * 60 * 1000);
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier, type } }),
    prisma.verificationToken.create({ data: { identifier, token, type, expires } }),
  ]);
  return rawToken;
}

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
      emailVerified: null,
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

  const token = await issueToken(normalizedEmail, "email-verification");
  try {
    const delivery = await sendAccountLinkEmail({ to: normalizedEmail, kind: "verify", link: `${authBaseUrl()}/auth/verify?token=${encodeURIComponent(token)}` });
    return { ok: true, message: delivery === "console" ? "Account created. Check the server console for your verification link before signing in." : "Account created. Check your email to verify your account before signing in." };
  } catch {
    return { ok: false, error: "Account created, but verification email delivery failed. Check SMTP configuration and request a new link." };
  }
}

export async function verifyEmailToken(rawToken: string): Promise<ActionResult> {
  if (!rawToken || rawToken.length > 200) return { ok: false, error: "Invalid or expired verification link." };
  const token = crypto.createHash("sha256").update(rawToken).digest("hex");
  const record = await prisma.verificationToken.findFirst({ where: { token, type: "email-verification", expires: { gt: new Date() } } });
  if (!record) return { ok: false, error: "Invalid or expired verification link." };

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { email: record.identifier }, data: { emailVerified: new Date() } });
    await tx.verificationToken.delete({ where: { token: record.token } });
  });
  return { ok: true, message: "Email verified. You can now sign in." };
}

export async function resendVerificationEmail(emailInput: string): Promise<ActionResult> {
  const email = emailInput.trim().toLowerCase();
  // Avoid account enumeration in the response.
  const user = await prisma.user.findUnique({ where: { email }, select: { email: true, emailVerified: true, status: true } });
  if (user && !user.emailVerified && user.status === "ACTIVE") {
    const token = await issueToken(user.email, "email-verification");
    await sendAccountLinkEmail({ to: user.email, kind: "verify", link: `${authBaseUrl()}/auth/verify?token=${encodeURIComponent(token)}` }).catch((error) => console.error("Verification email delivery failed.", error));
  }
  return { ok: true, message: "If the account needs verification, a link has been written to the server console." };
}

export async function requestPasswordReset(emailInput: string): Promise<ActionResult> {
  const email = emailInput.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email }, select: { email: true, status: true, passwordHash: true } });
  if (user && user.status === "ACTIVE" && user.passwordHash) {
    const token = await issueToken(user.email, "password-reset");
    await sendAccountLinkEmail({ to: user.email, kind: "reset", link: `${authBaseUrl()}/auth/reset-password?token=${encodeURIComponent(token)}` }).catch((error) => console.error("Password reset email delivery failed.", error));
  }
  return { ok: true, message: "If an eligible account exists, a reset link has been written to the server console." };
}

export async function resetPassword(rawToken: string, newPassword: string): Promise<ActionResult> {
  if (!rawToken || rawToken.length > 200) return { ok: false, error: "Invalid or expired reset link." };
  if (newPassword.length < 8 || newPassword.length > 128) return { ok: false, error: "Password must be 8–128 characters." };
  const token = crypto.createHash("sha256").update(rawToken).digest("hex");
  const record = await prisma.verificationToken.findFirst({ where: { token, type: "password-reset", expires: { gt: new Date() } } });
  if (!record) return { ok: false, error: "Invalid or expired reset link." };
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { email: record.identifier }, data: { passwordHash } });
    await tx.verificationToken.deleteMany({ where: { identifier: record.identifier, type: "password-reset" } });
  });
  revalidatePath("/auth/sign-in");
  return { ok: true, message: "Password updated. You can sign in now." };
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
