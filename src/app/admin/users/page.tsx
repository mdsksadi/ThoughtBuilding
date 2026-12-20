import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { setUserStatus, toggleUserRole } from "@/server/actions/admin";

export const dynamic = "force-dynamic";
const ROLES = ["READER","AUTHOR","MODERATOR","ADMIN","SUPER_ADMIN"] as const;

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/users");
  if (!canAdmin(session.user.roles)) redirect("/dashboard");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { profile: true, roles: { include: { role: true } }, _count: { select: { articles: true, comments: true } } },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">User management</h1>
        <p className="mt-3 text-muted-foreground">Manage user status and role assignments.</p>
      </div>
      <div className="space-y-4">
        {users.map((u) => {
          const roleNames = u.roles.map((r) => r.role.name);
          return (
            <Card key={u.id}>
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-xl">{u.profile?.displayName || u.name || u.email}</CardTitle>
                    <CardDescription>{u.email} · @{u.profile?.username || "no-username"} · {u._count.articles} articles · {u._count.comments} comments</CardDescription>
                  </div>
                  <Badge variant="outline">{u.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {roleNames.length ? roleNames.map((r) => <Badge key={r} variant="secondary">{r}</Badge>) : <span className="text-sm text-muted-foreground">No roles</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["ACTIVE","SUSPENDED","DEACTIVATED"] as const).map((status) => (
                    <form key={status} action={async () => { "use server"; await setUserStatus(u.id, status); }}>
                      <Button type="submit" variant={u.status === status ? "default" : "outline"} size="sm" disabled={u.status === status}>{status}</Button>
                    </form>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((role) => {
                    const has = roleNames.includes(role);
                    return (
                      <form key={role} action={async () => { "use server"; await toggleUserRole(u.id, role, !has); }}>
                        <Button type="submit" variant={has ? "secondary" : "outline"} size="sm">{has ? `Remove ${role}` : `Add ${role}`}</Button>
                      </form>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
