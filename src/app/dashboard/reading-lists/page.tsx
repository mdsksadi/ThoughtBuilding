import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReadingListsManager } from "@/components/dashboard/reading-lists-manager";

export const dynamic = "force-dynamic";

export default async function ReadingListsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/reading-lists");

  const lists = await prisma.readingList.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { items: { include: { article: { select: { id: true, title: true, slug: true } } }, orderBy: { createdAt: "desc" } } },
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Reading lists</h1>
        <p className="mt-3 text-muted-foreground">Organize articles you want to revisit.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Your lists</CardTitle>
          <CardDescription>Create private lists and manage saved articles.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReadingListsManager lists={lists.map((l) => ({ id: l.id, name: l.name, description: l.description, items: l.items.map((i) => ({ article: i.article })) }))} />
        </CardContent>
      </Card>
    </main>
  );
}
