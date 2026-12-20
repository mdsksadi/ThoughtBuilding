import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NotificationsPanel } from "@/components/dashboard/notifications-panel";
import { NotificationPreferencesForm } from "@/components/dashboard/notification-preferences-form";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/notifications");

  const [items, prefs] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }).catch(() => []),
    prisma.notificationPreference.findUnique({ where: { userId: session.user.id } }).catch(() => null),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Notifications</h1>
        <p className="mt-3 text-muted-foreground">Editorial updates and community activity.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Inbox</CardTitle>
            <CardDescription>Recent notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <NotificationsPanel items={items.map((n) => ({ id: n.id, title: n.title, body: n.body, link: n.link, isRead: n.isRead, createdAt: n.createdAt.toISOString() }))} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Control which in-app notifications you receive.</CardDescription>
          </CardHeader>
          <CardContent>
            <NotificationPreferencesForm
              initial={{
                editorialEmails: prefs?.editorialEmails ?? true,
                commentNotifications: prefs?.commentNotifications ?? true,
                followerNotifications: prefs?.followerNotifications ?? true,
                systemNotifications: prefs?.systemNotifications ?? true,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
