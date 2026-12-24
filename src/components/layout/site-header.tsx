import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight, Menu, PenSquare, Search } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/[0.92] backdrop-blur-md">
      <div className="hidden border-b border-border/70 lg:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-2 text-[11px] tracking-[0.08em] text-muted-foreground">
          <p className="uppercase">{t("communityTagline")}</p>
          <div className="flex items-center gap-5">
            <span>English / বাংলা</span>
            <span className="h-3 w-px bg-border" />
            <span>{t("independentPlatform")}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-[74px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-10">
          <Link href="/" className="shrink-0">
            <BrandMark />
          </Link>
          <nav className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="text-[13px] tracking-[0.01em] text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/search" className="hidden sm:inline-flex">
            <Button variant="ghost" size="icon" aria-label={t("search")} className="rounded-[4px]">
              <Search className="h-4 w-4" />
            </Button>
          </Link>
          <div className="hidden md:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <Link href="/dashboard/articles/new" className="hidden xl:inline-flex">
            <Button variant="outline" className="gap-2">
              <PenSquare className="h-4 w-4" />
              {t("write")}
            </Button>
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-2">
              {reviewer && (
                <Link href="/admin/reviews" className="hidden md:inline-flex">
                  <Button variant="ghost" className="px-3">{t("admin")}</Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="ghost" className="px-3">{t("dashboard")}</Button>
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button type="submit" variant="default" className="hidden sm:inline-flex">{t("signOut")}</Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/sign-in" className="hidden md:inline-flex">
                <Button variant="ghost" className="px-3">{t("signIn")}</Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button className="gap-2">
                  {t("signUp")}
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

          <details className="group relative lg:hidden">
            <summary className="list-none">
              <span className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-foreground/80 hover:bg-accent">
                <Menu className="h-4 w-4" />
              </span>
            </summary>
            <div className="absolute right-0 top-12 w-64 rounded-[6px] border bg-background p-3 shadow-lg">
              <nav className="flex flex-col">
                {navItems.map((item) => (
                  <Link key={item.key} href={item.href} className="rounded-[4px] px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
                    {t(item.key)}
                  </Link>
                ))}
                <div className="my-2 border-t" />
                <Link href="/search" className="rounded-[4px] px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">{t("search")}</Link>
                <Link href="/dashboard/articles/new" className="rounded-[4px] px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">{t("write")}</Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
