import Link from "next/link";
import { BrandMark } from "@/components/branding/brand-mark";
import { VerifyEmailForm } from "@/components/auth/account-recovery-form";

type Props = { searchParams: { token?: string } };
export default function VerifyEmailPage({ searchParams }: Props) {
  const token = searchParams.token || "";
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-12">
    <Link href="/" className="mb-10 inline-block"><BrandMark /></Link>
    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Account verification</p>
    <h1 className="mt-3 font-serif text-4xl font-semibold">Verify your email</h1>
    <p className="mb-8 mt-3 text-muted-foreground">Verification links expire after 24 hours and can only be used once.</p>
    <VerifyEmailForm token={token} />
    <Link href="/auth/sign-in" className="mt-6 text-sm text-muted-foreground underline underline-offset-4">Go to sign in</Link>
  </main>;
}
