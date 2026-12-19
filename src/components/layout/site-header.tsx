import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PenSquare, Search } from "lucide-react";
import { BrandMark } from "@/components/branding/brand-mark";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { auth, signOut } from "@/lib/auth";
import { canReview } from "@/lib/rbac";

const navItems = [
  { href: "/", key: "home" },
  { href: "/explore", key: "explore" },
  { href: "/categories", key: "categories" },
  { href: "/authors", key: "authors" },
  { href: "/challenges", key: "challenges" },
  { href: "/about", key: "about" },
] as const;

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const session = await auth();
  const reviewer = canReview(session?.user?.roles);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="shrink-0">
            <BrandMark />
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {navItems.map((item) => (
              <Link key={item.key} href={item.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/search" className="hidden sm:inline-flex">
            <Button variant="ghost" size="icon" aria-label={t("search")}>
              <Search className="h-4 w-4" />
            </Button>
          </Link>
          <LanguageSwitcher />
          <ThemeToggle />
          <Link href="/dashboard/articles/new" className="hidden sm:inline-flex">
            <Button variant="outline" className="gap-2">
              <PenSquare className="h-4 w-4" />
              {t("write")}
            </Button>
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-2">
              {reviewer && (
                <Link href="/admin/reviews" className="hidden md:inline-flex">
                  <Button variant="ghost">Admin</Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="ghost">{t("dashboard")}</Button>
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button type="submit" variant="default">{t("signOut")}</Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/sign-in" className="hidden sm:inline-flex">
                <Button variant="ghost">{t("signIn")}</Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button>{t("signUp")}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
