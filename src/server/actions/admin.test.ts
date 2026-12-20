import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  canAdmin: vi.fn(),
  canModerate: vi.fn(),
  categoryCreate: vi.fn(),
  roleFindUnique: vi.fn(),
  userRoleUpsert: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/rbac", () => ({ canAdmin: mocks.canAdmin, canModerate: mocks.canModerate }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    category: { create: mocks.categoryCreate },
    role: { findUnique: mocks.roleFindUnique },
    userRole: { upsert: mocks.userRoleUpsert },
    $transaction: mocks.transaction,
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { createCategory, toggleUserRole } from "@/server/actions/admin";

describe("admin server-action authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects anonymous category mutations before touching the database", async () => {
    mocks.auth.mockResolvedValue(null);

    await expect(createCategory({ name: "Essays" })).resolves.toEqual({
      ok: false,
      error: "Unauthorized.",
    });
    expect(mocks.categoryCreate).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("rejects users without admin capability before touching the database", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "reader-1", roles: ["READER"] } });
    mocks.canAdmin.mockReturnValue(false);

    await expect(createCategory({ name: "Essays" })).resolves.toEqual({
      ok: false,
      error: "Forbidden.",
    });
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("does not allow a regular admin to assign the SUPER_ADMIN role", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "admin-1", roles: ["ADMIN"] } });
    mocks.canAdmin.mockReturnValue(true);

    await expect(toggleUserRole("user-2", "SUPER_ADMIN", true)).resolves.toEqual({
      ok: false,
      error: "Only a super administrator can change the SUPER_ADMIN role.",
    });
    expect(mocks.roleFindUnique).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});
