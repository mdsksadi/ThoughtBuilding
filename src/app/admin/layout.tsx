import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireRole } from "@/lib/rbac";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <AdminNav />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
