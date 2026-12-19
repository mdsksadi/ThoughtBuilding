import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ email: z.string().email(), locale: z.string().optional() });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const json = form ? null : await request.json().catch(() => null);
  const email = String(form?.get("email") ?? (json as any)?.email ?? "").trim().toLowerCase();
  const locale = String(form?.get("locale") ?? (json as any)?.locale ?? "en");

  const parsed = schema.safeParse({ email, locale });
  if (!parsed.success) {
    if (form) return NextResponse.redirect(new URL("/?newsletter=invalid", request.url));
    return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 });
  }

  await prisma.newsletterSubscription.upsert({
    where: { email: parsed.data.email },
    update: { isActive: true, locale: parsed.data.locale || "en" },
    create: { email: parsed.data.email, locale: parsed.data.locale || "en" },
  });

  if (form) return NextResponse.redirect(new URL("/?newsletter=ok", request.url));
  return NextResponse.json({ ok: true });
}
