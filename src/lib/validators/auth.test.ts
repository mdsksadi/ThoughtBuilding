import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/lib/validators/auth";
import { profileSchema } from "@/lib/validators/profile";
import { articleEditorSchema } from "@/lib/validators/article";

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

  it("only accepts safe HTTP(S) or local upload image references in profiles", () => {
    const profile = {
      name: "Writer", username: "writer_1", displayName: "Writer", penName: "", bio: "",
      profession: "", country: "", websiteUrl: "", twitterUrl: "", linkedinUrl: "", githubUrl: "",
      isPublic: true, showEmail: false,
    };
    expect(profileSchema.safeParse({ ...profile, image: "javascript:alert(1)" }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, image: "/uploads/avatars/photo.png" }).success).toBe(true);
    expect(profileSchema.safeParse({ ...profile, coverImage: "/uploads/../private.txt" }).success).toBe(false);
  });

  it("rejects unsafe article cover references", () => {
    const article = {
      title: "Valid article title", language: "EN", content: { type: "doc", content: [] }, coverImage: "data:image/svg+xml,<svg/>",
    };
    expect(articleEditorSchema.safeParse(article).success).toBe(false);
  });
});
