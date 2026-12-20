import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DeleteTagButton } from "@/components/admin/delete-tag-button";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/admin/tags");
  if (!canAdmin(session.user.roles)) redirect("/dashboard");

  const tags = await prisma.tag.findMany({
    orderBy: [{ articles: { _count: "desc" } }, { name: "asc" }],
    include: { _count: { select: { articles: true } } },
    take: 200,
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Tags</h1>
        <p className="mt-3 text-muted-foreground">Review and clean up article tags.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All tags</CardTitle>
          <CardDescription>{tags.length} tags</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Tag</th>
                <th className="py-2 pr-3 font-medium">Slug</th>
                <th className="py-2 pr-3 font-medium">Articles</th>
                <th className="py-2 pr-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((t) => (
                <tr key={t.id} className="border-t border-border/70">
                  <td className="py-3 pr-3 font-medium">{t.name}</td>
                  <td className="py-3 pr-3 text-muted-foreground">{t.slug}</td>
                  <td className="py-3 pr-3">{t._count.articles}</td>
                  <td className="py-3"><DeleteTagButton tagId={t.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {tags.length === 0 && <p className="py-6 text-sm text-muted-foreground">No tags yet.</p>}
        </CardContent>
      </Card>
    </main>
  );
}
