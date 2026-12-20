import Link from "next/link";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/translations", label: "Translations" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/tags", label: "Tags" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/audit", label: "Audit log" },
  { href: "/admin/challenges", label: "Challenges" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav() {
  return (
    <div className="border-b border-border/70 bg-background/70">
      <div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 py-3 text-sm sm:px-6">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground">
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
