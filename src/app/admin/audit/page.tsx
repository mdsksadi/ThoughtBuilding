import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/audit");
  if (!canAdmin(session.user.roles)) redirect("/dashboard");

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { actor: { select: { name: true, email: true } } },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Audit log</h1>
        <p className="mt-3 text-muted-foreground">Recent administrative and moderation actions.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>{logs.length} entries</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Time</th>
                <th className="py-2 pr-3 font-medium">Actor</th>
                <th className="py-2 pr-3 font-medium">Action</th>
                <th className="py-2 pr-3 font-medium">Target</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-border/70 align-top">
                  <td className="py-3 pr-3 whitespace-nowrap text-muted-foreground">{formatDate(log.createdAt)}</td>
                  <td className="py-3 pr-3">{log.actor?.name || log.actor?.email || "System"}</td>
                  <td className="py-3 pr-3 font-medium">{log.action}</td>
                  <td className="py-3 pr-3 text-muted-foreground">
                    {[log.targetType, log.targetId].filter(Boolean).join(" · ") || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <p className="py-6 text-sm text-muted-foreground">No audit entries yet.</p>}
        </CardContent>
      </Card>
    </main>
  );
}
