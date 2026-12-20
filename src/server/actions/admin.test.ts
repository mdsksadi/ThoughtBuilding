import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  canAdmin: vi.fn(),
  canModerate: vi.fn(),
  shouldNotify: vi.fn(),
  categoryCreate: vi.fn(),
  roleFindUnique: vi.fn(),
  userRoleUpsert: vi.fn(),
  transaction: vi.fn(),
  reportFindUnique: vi.fn(),
  reportUpdate: vi.fn(),
  notificationCreate: vi.fn(),
  auditCreate: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/rbac", () => ({ canAdmin: mocks.canAdmin, canModerate: mocks.canModerate }));
vi.mock("@/lib/notification-prefs", () => ({ shouldNotify: mocks.shouldNotify }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    category: { create: mocks.categoryCreate },
    role: { findUnique: mocks.roleFindUnique },
    userRole: { upsert: mocks.userRoleUpsert },
    report: { findUnique: mocks.reportFindUnique, update: mocks.reportUpdate },
    notification: { create: mocks.notificationCreate },
    auditLog: { create: mocks.auditCreate },
    $transaction: mocks.transaction,
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { createCategory, toggleUserRole, updateReportStatus } from "@/server/actions/admin";

describe("admin server-action authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        report: { findUnique: mocks.reportFindUnique, update: mocks.reportUpdate },
        notification: { create: mocks.notificationCreate },
        auditLog: { create: mocks.auditCreate },
      }),
    );
    mocks.reportFindUnique.mockResolvedValue({ reporterId: "reporter-1", status: "OPEN" });
    mocks.shouldNotify.mockResolvedValue(true);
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

  it("saves report resolution and notifies the reporter when status changes", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "moderator-1", roles: ["MODERATOR"] } });
    mocks.canModerate.mockReturnValue(true);

    await expect(updateReportStatus("report-1", "RESOLVED", "We removed the reported content.")).resolves.toEqual({
      ok: true,
      message: "Report updated.",
    });

    expect(mocks.reportUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "report-1" },
      data: expect.objectContaining({ status: "RESOLVED", resolution: "We removed the reported content." }),
    }));
    expect(mocks.notificationCreate).toHaveBeenCalledWith({
      data: {
        userId: "reporter-1",
        actorId: "moderator-1",
        type: "REPORT_UPDATE",
        title: "Your report was updated",
        body: "We removed the reported content.",
        link: "/dashboard/notifications",
      },
    });
  });
});
