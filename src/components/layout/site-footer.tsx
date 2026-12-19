import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/branding/brand-mark";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <BrandMark />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">{t("about")}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">{t("platform")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/explore" className="hover:text-foreground">{nav("explore")}</Link></li>
            <li><Link href="/categories" className="hover:text-foreground">{nav("categories")}</Link></li>
            <li><Link href="/authors" className="hover:text-foreground">{nav("authors")}</Link></li>
            <li><Link href="/challenges" className="hover:text-foreground">{nav("challenges")}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">{t("company")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">{nav("about")}</Link></li>
            <li><Link href="/search" className="hover:text-foreground">{nav("search")}</Link></li>
            <li><Link href="/auth/sign-up" className="hover:text-foreground">Become an author</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">{t("legal")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
            <li><Link href="/cookies" className="hover:text-foreground">Cookie Policy</Link></li>
            <li><Link href="/imprint" className="hover:text-foreground">Legal / Imprint</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} ThoughtBuilding. {t("rights")}</p>
          <p>Made for thoughtful publishing.</p>
        </div>
      </div>
    </footer>
  );
}
