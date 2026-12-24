import Link from "next/link";
import { getTranslations } from "next-intl/server";

const items = [
  { href: "/admin", key: "overview" },
  { href: "/admin/reviews", key: "reviews" },
  { href: "/admin/translations", key: "translations" },
  { href: "/admin/users", key: "users" },
  { href: "/admin/categories", key: "categories" },
  { href: "/admin/tags", key: "tags" },
  { href: "/admin/reports", key: "reports" },
  { href: "/admin/audit", key: "audit" },
  { href: "/admin/challenges", key: "challenges" },
  { href: "/admin/settings", key: "settings" },
];

export async function AdminNav() {
  const t = await getTranslations("adminNav");
  return (
    <div className="border-b border-border/70 bg-background/70">
      <div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 py-3 text-sm sm:px-6">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground">
            {t(item.key)}
          </Link>
        ))}
      </div>
    </div>
  );
}
