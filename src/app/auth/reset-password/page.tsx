import Link from "next/link";
import { BrandMark } from "@/components/branding/brand-mark";
import { ResetPasswordForm } from "@/components/auth/account-recovery-form";

type Props = { searchParams: { token?: string } };
export default function ResetPasswordPage({ searchParams }: Props) {
  const token = searchParams.token || "";
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-12">
    <Link href="/" className="mb-10 inline-block"><BrandMark /></Link>
    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Account recovery</p>
    <h1 className="mt-3 font-serif text-4xl font-semibold">Choose a new password</h1>
    <p className="mb-8 mt-3 text-muted-foreground">Reset links expire after one hour and can only be used once.</p>
    <ResetPasswordForm token={token} />
    <Link href="/auth/sign-in" className="mt-6 text-sm text-muted-foreground underline underline-offset-4">Back to sign in</Link>
  </main>;
}
