import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", key: "overview" },
  { href: "/dashboard/articles/new", key: "write" },
  { href: "/dashboard/bookmarks", key: "bookmarks" },
  { href: "/dashboard/reading-lists", key: "readingLists" },
  { href: "/dashboard/following", key: "following" },
  { href: "/dashboard/history", key: "history" },
  { href: "/dashboard/notifications", key: "notifications" },
  { href: "/dashboard/analytics", key: "analytics" },
  { href: "/dashboard/earnings", key: "earnings" },
  { href: "/dashboard/profile", key: "profile" },
];

export async function DashboardNav({ current }: { current?: string }) {
  const t = await getTranslations("dashboardNav");
  return (
    <div className="border-b border-border/70 bg-background/70">
      <div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 py-3 text-sm sm:px-6">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
              current === item.href && "text-foreground",
            )}
          >
            {t(item.key)}
          </Link>
        ))}
      </div>
    </div>
  );
}
