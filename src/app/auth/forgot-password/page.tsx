import Link from "next/link";
import { BrandMark } from "@/components/branding/brand-mark";
import { RequestRecoveryForm } from "@/components/auth/account-recovery-form";

export default function ForgotPasswordPage() {
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-12">
    <Link href="/" className="mb-10 inline-block"><BrandMark /></Link>
    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Account recovery</p>
    <h1 className="mt-3 font-serif text-4xl font-semibold">Reset your password</h1>
    <p className="mb-8 mt-3 text-muted-foreground">Enter your account email. If eligible, a time-limited link will be printed to the local server console.</p>
    <RequestRecoveryForm mode="reset" />
    <Link href="/auth/sign-in" className="mt-6 text-sm text-muted-foreground underline underline-offset-4">Back to sign in</Link>
  </main>;
}
