import { describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
import { canAdmin, canModerate, canReview, hasRole } from "@/lib/rbac";

describe("role helpers", () => {
  it("handles absent roles safely", () => {
    expect(hasRole(undefined, ["AUTHOR"])).toBe(false);
    expect(canReview(undefined)).toBe(false);
    expect(canAdmin(undefined)).toBe(false);
  });

  it("recognizes reviewer and moderator roles", () => {
    expect(canReview(["MODERATOR"])).toBe(true);
    expect(canModerate(["ADMIN"])).toBe(true);
    expect(canReview(["AUTHOR"])).toBe(false);
  });

  it("only grants admin access to administrators", () => {
    expect(canAdmin(["ADMIN"])).toBe(true);
    expect(canAdmin(["SUPER_ADMIN"])).toBe(true);
    expect(canAdmin(["MODERATOR"])).toBe(false);
  });
});
