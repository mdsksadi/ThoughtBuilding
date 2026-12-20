"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdmin, canModerate } from "@/lib/rbac";
import { slugifyText } from "@/lib/utils";
import { shouldNotify } from "@/lib/notification-prefs";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

async function requireModerator() {
  const session = await auth();
  if (!session?.user?.id) return { ok: false as const, error: "Unauthorized." };
  if (!canModerate(session.user.roles)) return { ok: false as const, error: "Forbidden." };
  return { ok: true as const, session };
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return { ok: false as const, error: "Unauthorized." };
  if (!canAdmin(session.user.roles)) return { ok: false as const, error: "Forbidden." };
  return { ok: true as const, session };
}

const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().max(120).optional().or(z.literal("")),
  description: z.string().max(300).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export async function createCategory(input: unknown): Promise<ActionResult<{ id: string }>> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid category." };
  const d = parsed.data;
  const slug = slugifyText(d.slug?.trim() || d.name);
  if (!slug) return { ok: false, error: "Slug could not be generated." };
  try {
    const category = await prisma.$transaction(async (tx) => {
      const created = await tx.category.create({
        data: { name: d.name.trim(), slug, description: d.description?.trim() || null, sortOrder: d.sortOrder, isActive: d.isActive },
        select: { id: true },
      });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "category.create", targetType: "CATEGORY", targetId: created.id, metadata: { slug, name: d.name.trim() } } });
      return created;
    });
    revalidatePath("/admin/categories");
    revalidatePath("/categories");
    revalidatePath("/explore");
    return { ok: true, data: { id: category.id }, message: "Category created." };
  } catch {
    return { ok: false, error: "Could not create category. Slug may already exist." };
  }
}

export async function updateCategory(categoryId: string, input: unknown): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid category." };
  const d = parsed.data;
  const slug = slugifyText(d.slug?.trim() || d.name);
  if (!slug) return { ok: false, error: "Slug could not be generated." };
  try {
    await prisma.$transaction(async (tx) => {
      await tx.category.update({
        where: { id: categoryId },
        data: { name: d.name.trim(), slug, description: d.description?.trim() || null, sortOrder: d.sortOrder, isActive: d.isActive },
      });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "category.update", targetType: "CATEGORY", targetId: categoryId, metadata: { slug } } });
    });
    revalidatePath("/admin/categories");
    revalidatePath("/categories");
    revalidatePath(`/category/${slug}`);
    revalidatePath("/explore");
    return { ok: true, message: "Category updated." };
  } catch {
    return { ok: false, error: "Could not update category." };
  }
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  try {
    await prisma.$transaction(async (tx) => {
      await tx.category.delete({ where: { id: categoryId } });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "category.delete", targetType: "CATEGORY", targetId: categoryId } });
    });
    revalidatePath("/admin/categories");
    revalidatePath("/categories");
    revalidatePath("/explore");
    return { ok: true, message: "Category deleted." };
  } catch {
    return { ok: false, error: "Could not delete category." };
  }
}

export async function deleteTag(tagId: string): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  try {
    await prisma.$transaction(async (tx) => {
      await tx.tag.delete({ where: { id: tagId } });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "tag.delete", targetType: "TAG", targetId: tagId } });
    });
    revalidatePath("/admin/tags");
    return { ok: true, message: "Tag deleted." };
  } catch {
    return { ok: false, error: "Could not delete tag." };
  }
}

const userStatusSchema = z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]);
export async function setUserStatus(userId: string, status: string): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = userStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Invalid status." };
  if (userId === guard.session.user.id && parsed.data !== "ACTIVE") {
    return { ok: false, error: "You cannot deactivate your own account." };
  }
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { roles: { select: { role: { select: { name: true } } } } },
  });
  if (!target) return { ok: false, error: "User not found." };
  if (target.roles.some(({ role }) => role.name === "SUPER_ADMIN") && !guard.session.user.roles.includes("SUPER_ADMIN")) {
    return { ok: false, error: "Only a super administrator can change this account's status." };
  }
  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { status: parsed.data } });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "user.status.update", targetType: "USER", targetId: userId, metadata: { status: parsed.data } } });
    });
  } catch {
    return { ok: false, error: "Could not update user status." };
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "User status updated." };
}

const roleSchema = z.enum(["READER", "AUTHOR", "MODERATOR", "ADMIN", "SUPER_ADMIN"]);
export async function toggleUserRole(userId: string, roleName: string, enabled: boolean): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = roleSchema.safeParse(roleName);
  if (!parsed.success) return { ok: false, error: "Invalid role." };
  if (typeof enabled !== "boolean") return { ok: false, error: "Invalid role operation." };
  if (parsed.data === "SUPER_ADMIN" && !guard.session.user.roles.includes("SUPER_ADMIN")) {
    return { ok: false, error: "Only a super administrator can change the SUPER_ADMIN role." };
  }
  if (userId === guard.session.user.id && parsed.data === "SUPER_ADMIN" && !enabled) {
    return { ok: false, error: "You cannot remove your own SUPER_ADMIN role." };
  }
  const role = await prisma.role.findUnique({ where: { name: parsed.data }, select: { id: true } });
  if (!role) return { ok: false, error: "Role not found. Run database seed." };

  try {
    await prisma.$transaction(async (tx) => {
      if (enabled) {
        await tx.userRole.upsert({ where: { userId_roleId: { userId, roleId: role.id } }, update: {}, create: { userId, roleId: role.id, assignedBy: guard.session.user.id } });
      } else {
        if (parsed.data === "SUPER_ADMIN") {
          const count = await tx.userRole.count({ where: { roleId: role.id } });
          const assigned = await tx.userRole.count({ where: { userId, roleId: role.id } });
          if (assigned && count <= 1) throw new Error("Cannot remove the last SUPER_ADMIN role.");
        }
        await tx.userRole.deleteMany({ where: { userId, roleId: role.id } });
      }
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: enabled ? "user.role.assign" : "user.role.remove", targetType: "USER", targetId: userId, metadata: { role: parsed.data } } });
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error && error.message.includes("last SUPER_ADMIN") ? error.message : "Could not update user role." };
  }

  revalidatePath("/admin/users");
  return { ok: true, message: `Role ${enabled ? "assigned" : "removed"}.` };
}

const reportStatusSchema = z.enum(["OPEN", "UNDER_REVIEW", "RESOLVED", "DISMISSED"]);
export async function updateReportStatus(reportId: string, status: string, resolution?: string): Promise<ActionResult> {
  const guard = await requireModerator();
  if (!guard.ok) return guard;
  const parsed = reportStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Invalid status." };
  if (resolution !== undefined && (typeof resolution !== "string" || resolution.length > 2000)) {
    return { ok: false, error: "Resolution must be 2,000 characters or fewer." };
  }
  const cleanResolution = resolution?.trim() || null;
  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: { reporterId: true, status: true },
      });
      if (!report) throw new Error("Report not found.");
      await tx.report.update({
        where: { id: reportId },
        data: {
          status: parsed.data,
          handledById: guard.session.user.id,
          resolution: cleanResolution,
          resolvedAt: ["RESOLVED", "DISMISSED"].includes(parsed.data) ? new Date() : null,
        },
      });
      await tx.auditLog.create({ data: { actorId: guard.session.user.id, action: "report.status.update", targetType: "REPORT", targetId: reportId, metadata: { status: parsed.data } } });
      if (report.status !== parsed.data && await shouldNotify(report.reporterId, "REPORT_UPDATE")) {
        await tx.notification.create({
          data: {
            userId: report.reporterId,
            actorId: guard.session.user.id,
            type: "REPORT_UPDATE",
            title: "Your report was updated",
            body: cleanResolution || `Your report status is now ${parsed.data.replace(/_/g, " ").toLowerCase()}.`,
            link: "/dashboard/notifications",
          },
        });
      }
    });
  } catch {
    return { ok: false, error: "Could not update report. It may no longer exist." };
  }
  revalidatePath("/admin/reports");
  return { ok: true, message: "Report updated." };
}
