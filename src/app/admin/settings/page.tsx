import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";

export const dynamic = "force-dynamic";

function objectValue(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function numberOr(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export default async function PlatformSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/settings");
  if (!canAdmin(session.user.roles)) redirect("/dashboard");
  const records = await prisma.platformSettings.findMany({ where: { key: { in: ["site.general", "ranking.weights"] } } });
  const site = objectValue(records.find((item) => item.key === "site.general")?.value);
  const weights = objectValue(records.find((item) => item.key === "ranking.weights")?.value);

  return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <header className="mb-8"><p className="text-sm font-medium text-primary">Admin</p><h1 className="mt-2 font-serif text-4xl font-semibold">Platform settings</h1><p className="mt-3 text-muted-foreground">Manage site identity and ranking configuration.</p></header>
    <Card><CardHeader><CardTitle>Configuration</CardTitle><CardDescription>Changes are stored in the database and recorded in the audit log.</CardDescription></CardHeader><CardContent><PlatformSettingsForm initial={{
      siteName: typeof site.siteName === "string" ? site.siteName : "ThoughtBuilding",
      siteTagline: typeof site.siteTagline === "string" ? site.siteTagline : "Build thought. Share meaning.",
      defaultLocale: site.defaultLocale === "bn" ? "bn" : "en",
      editorial: numberOr(weights.editorial, 0.3),
      engagement: numberOr(weights.engagement, 0.3),
      readership: numberOr(weights.readership, 0.15),
      consistency: numberOr(weights.consistency, 0.15),
      community: numberOr(weights.community, 0.1),
    }} /></CardContent></Card>
  </main>;
}
