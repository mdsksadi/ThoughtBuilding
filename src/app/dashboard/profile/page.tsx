import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/profile");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true } }).catch(() => null);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-3xl">Profile settings</CardTitle>
          <CardDescription>Profile editing UI will be completed in Phase 4. Current stored profile data is shown below.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="text-muted-foreground">Name:</span> {user?.name || "-"}</p>
          <p><span className="text-muted-foreground">Email:</span> {user?.email || "-"}</p>
          <p><span className="text-muted-foreground">Username:</span> {user?.profile?.username || "-"}</p>
          <p><span className="text-muted-foreground">Bio:</span> {user?.profile?.bio || "-"}</p>
        </CardContent>
      </Card>
    </main>
  );
}
