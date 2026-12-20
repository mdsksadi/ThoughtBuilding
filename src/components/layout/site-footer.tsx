import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/branding/brand-mark";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/80 bg-muted/20 dark:bg-background">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 border-b border-border/70 pb-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <BrandMark />
            <p className="mt-6 max-w-sm text-[15px] leading-7 text-muted-foreground">{t("about")}</p>
            <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Editorial publishing • Community • Multilingual
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80">{t("platform")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><Link href="/explore" className="hover:text-foreground">{nav("explore")}</Link></li>
              <li><Link href="/categories" className="hover:text-foreground">{nav("categories")}</Link></li>
              <li><Link href="/authors" className="hover:text-foreground">{nav("authors")}</Link></li>
              <li><Link href="/challenges" className="hover:text-foreground">{nav("challenges")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80">{t("company")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground">{nav("about")}</Link></li>
              <li><Link href="/search" className="hover:text-foreground">{nav("search")}</Link></li>
              <li><Link href="/auth/sign-up" className="hover:text-foreground">Become an author</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80">{t("legal")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link></li>
              <li><Link href="/imprint" className="hover:text-foreground">Legal / Imprint</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-xs tracking-[0.02em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} ThoughtBuilding. {t("rights")}</p>
          <p>Built for thoughtful publishing.</p>
        </div>
      </div>
    </footer>
  );
}
