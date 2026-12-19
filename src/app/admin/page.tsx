import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
  const [users, articles, pending, published] = await Promise.all([
    prisma.user.count(),
    prisma.article.count(),
    prisma.article.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
  ]);

  const cards = [
    { title: "Editorial review queue", desc: "Approve, reject, or request changes for submitted articles.", href: "/admin/reviews", cta: "Open queue" },
    { title: "User management", desc: "View users, roles, and account status (next phase).", href: "/admin/reviews", cta: "Coming soon" },
    { title: "Reports & moderation", desc: "Handle reports, comments, and abuse controls (next phase).", href: "/admin/reviews", cta: "Coming soon" },
    { title: "Platform settings", desc: "Categories, ranking weights, and site configuration (next phase).", href: "/admin/reviews", cta: "Coming soon" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Platform administration</h1>
        <p className="mt-3 text-muted-foreground">Manage editorial review and platform operations.</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Users", users], ["Articles", articles], ["Pending review", pending], ["Published", published]].map(([label, value]) => (
          <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></CardContent></Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardHeader><CardTitle>{c.title}</CardTitle><CardDescription>{c.desc}</CardDescription></CardHeader>
            <CardContent>
              {c.title === "Editorial review queue" ? (
                <Button asChild><Link href={c.href}>{c.cta}</Link></Button>
              ) : (
                <p className="text-sm text-muted-foreground">Coming in next phases.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
