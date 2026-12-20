import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export type AppRole = "READER" | "AUTHOR" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");
  return session;
}

export async function requireRole(roles: AppRole[]) {
  const session = await requireUser();
  const userRoles = (session.user.roles || []) as string[];
  const ok = roles.some((r) => userRoles.includes(r));
  if (!ok) redirect("/dashboard");
  return session;
}

export function hasRole(userRoles: string[] | undefined, roles: AppRole[]) {
  return !!userRoles?.some((r) => roles.includes(r as AppRole));
}

export function canReview(userRoles: string[] | undefined) {
  return hasRole(userRoles, ["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
}

export function canModerate(userRoles: string[] | undefined) {
  return hasRole(userRoles, ["MODERATOR", "ADMIN", "SUPER_ADMIN"]);
}

export function canAdmin(userRoles: string[] | undefined) {
  return hasRole(userRoles, ["ADMIN", "SUPER_ADMIN"]);
}
