import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/branding/brand-mark";

export default function SignInPage({ searchParams }: { searchParams?: { error?: string; callbackUrl?: string } }) {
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
    <main className="min-h-screen bg-muted/20 px-4 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <Link href="/" className="mx-auto"><BrandMark /></Link>
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in to continue to ThoughtBuilding.</CardDescription>
          </CardHeader>
          <CardContent>
            {searchParams?.error && (
              <p className="mb-4 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                Invalid email or password.
              </p>
            )}
            <form action={action} className="space-y-4">
              <input type="hidden" name="callbackUrl" value={searchParams?.callbackUrl || "/dashboard"} />
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="you@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <PasswordInput id="password" name="password" required minLength={8} />
              </div>
              <Button type="submit" className="w-full">Sign in</Button>
            </form>
            <p className="mt-4 text-sm text-muted-foreground">
              No account? <Link href="/auth/sign-up" className="text-primary underline underline-offset-4">Create one</Link>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Local demo: admin@thoughtbuilding.local / Admin12345!
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
