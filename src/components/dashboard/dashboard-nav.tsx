import Link from "next/link";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/articles/new", label: "Write" },
  { href: "/dashboard/bookmarks", label: "Bookmarks" },
  { href: "/dashboard/reading-lists", label: "Reading lists" },
  { href: "/dashboard/following", label: "Following" },
  { href: "/dashboard/history", label: "History" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/earnings", label: "Earnings" },
  { href: "/dashboard/profile", label: "Profile" },
];

export function DashboardNav({ current }: { current?: string }) {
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
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
