import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { getTranslations } from "next-intl/server";
import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/branding/brand-mark";

export default async function SignInPage({ searchParams }: { searchParams?: { error?: string; callbackUrl?: string } }) {
  const t = await getTranslations("auth");
  async function action(formData: FormData) {
    "use server";
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const callbackUrl = String(formData.get("callbackUrl") || "/dashboard");
    try {
      await signIn("credentials", { email, password, redirectTo: callbackUrl });
    } catch (error) {
      if (error instanceof AuthError) {
        redirect(`/auth/sign-in?error=invalid`);
      }
      throw error;
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1200px] overflow-hidden border border-border/80 bg-card lg:grid-cols-[1fr_1fr]">
        <div className="hidden flex-col justify-between border-r border-border/70 bg-muted/20 p-10 dark:bg-muted/10 lg:flex">
          <Link href="/"><BrandMark /></Link>
          <div className="max-w-md">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("welcomeBack")}</p>
            <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.03em]">
              {t("returnConversation")}
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              {t("authDescription")}
            </p>
          </div>
          <p className="text-xs tracking-[0.08em] text-muted-foreground">{t("englishBengali")}</p>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <Link href="/" className="inline-block"><BrandMark /></Link>
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{t("signInEyebrow")}</p>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.02em]">{t("signInTitle")}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{t("signInDescription")}</p>

            {searchParams?.error && (
              <p className="mt-6 border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {t("invalidCredentials")}
              </p>
            )}

            <form action={action} className="mt-8 space-y-5">
              <input type="hidden" name="callbackUrl" value={searchParams?.callbackUrl || "/dashboard"} />
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[13px]">{t("email")}</Label>
                <Input id="email" name="email" type="email" required placeholder="you@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[13px]">{t("password")}</Label>
                <PasswordInput id="password" name="password" required minLength={8} />
              </div>
              <Button type="submit" className="h-11 w-full">{t("signInButton")}</Button>
            </form>

            <div className="mt-8 border-t border-border/70 pt-6">
              <p className="text-sm text-muted-foreground">
                {t("noAccount")} <Link href="/auth/sign-up" className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">{t("createOne")}</Link>
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                {t("localDemo")} <span className="text-foreground/80">admin@thoughtbuilding.local</span> / <span className="text-foreground/80">Admin12345!</span>
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                <Link href="/auth/forgot-password" className="text-foreground underline underline-offset-4">{t("forgotPassword")}</Link>
                <span className="px-2">·</span>
                <Link href="/auth/resend-verification" className="text-foreground underline underline-offset-4">{t("resendVerification")}</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
