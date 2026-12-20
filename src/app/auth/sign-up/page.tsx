"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { registerUser } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { BrandMark } from "@/components/branding/brand-mark";
import { toast } from "sonner";

export default function SignUpPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({ name: "", email: "", username: "", password: "" });

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1200px] overflow-hidden border border-border/80 bg-card lg:grid-cols-[1fr_1fr]">
        <div className="hidden flex-col justify-between border-r border-border/70 bg-muted/20 p-10 dark:bg-muted/10 lg:flex">
          <Link href="/"><BrandMark /></Link>
          <div className="max-w-md">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("joinEyebrow")}</p>
            <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.03em]">
              {t("joinTitle")}
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              {t("joinDescription")}
            </p>
            <div className="mt-10 space-y-4 text-sm text-foreground/80">
              {[t("benefitEditorial"), t("benefitMultilingual"), t("benefitCommunity")].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-2 h-px w-4 bg-primary/60" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs tracking-[0.08em] text-muted-foreground">{t("englishBengali")}</p>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <Link href="/" className="inline-block"><BrandMark /></Link>
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("createAccount")}</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.02em]">{t("joinHeading")}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{t("signupDescription")}</p>

            <form
              className="mt-8 space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                startTransition(async () => {
                  const res = await registerUser(form);
                  if (!res.ok) {
                    toast.error(res.error);
                    return;
                  }
                  toast.success(t("accountCreated"));
                  router.push("/auth/sign-in");
                });
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[13px]">{t("fullName")}</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[13px]">{t("username")}</Label>
                <Input id="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required placeholder="your_name" />
                <p className="text-xs text-muted-foreground">{t("usernameHint")}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[13px]">{t("email")}</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[13px]">{t("password")}</Label>
                <PasswordInput id="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
              <Button type="submit" className="h-11 w-full" disabled={pending}>{pending ? t("creating") : t("createAccount")}</Button>
            </form>

            <div className="mt-8 border-t border-border/70 pt-6">
              <p className="text-sm text-muted-foreground">
                {t("alreadyAccount")} <Link href="/auth/sign-in" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">{t("signInButton")}</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
