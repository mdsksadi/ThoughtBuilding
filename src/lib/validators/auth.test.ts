import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/lib/validators/auth";

describe("account input validation", () => {
  it("normalizes the expected sign-up shape through validation", () => {
    const result = signUpSchema.safeParse({
      name: "A Writer",
      email: "writer@example.com",
      username: "a_writer",
      password: "a-secure-password",
    });
    expect(result.success).toBe(true);
  });

  it("rejects malformed email, short password, and invalid username", () => {
    expect(signUpSchema.safeParse({
      name: "A Writer",
      email: "not-an-email",
      username: "Has Space",
      password: "short",
    }).success).toBe(false);
  });

  it("requires a valid email and minimum password length for sign-in", () => {
    expect(signInSchema.safeParse({ email: "writer@example.com", password: "password1" }).success).toBe(true);
    expect(signInSchema.safeParse({ email: "writer", password: "short" }).success).toBe(false);
  });
});
