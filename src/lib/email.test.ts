import { afterEach, describe, expect, it, vi } from "vitest";
import { sendAccountLinkEmail } from "@/lib/email";

describe("account email delivery fallback", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("writes links to console in development without SMTP", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("SMTP_HOST", "");
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);
    await expect(sendAccountLinkEmail({ to: "writer@example.com", kind: "verify", link: "http://localhost:3000/auth/verify?token=abc" })).resolves.toBe("console");
    expect(log).toHaveBeenCalledWith("[ThoughtBuilding email verification] http://localhost:3000/auth/verify?token=abc");
  });

  it("requires SMTP in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SMTP_HOST", "");
    await expect(sendAccountLinkEmail({ to: "writer@example.com", kind: "reset", link: "https://example.test/reset?token=abc" })).rejects.toThrow("SMTP_HOST is required");
  });
});
