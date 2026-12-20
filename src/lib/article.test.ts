import { describe, expect, it } from "vitest";
import { computeReadingTime, excerptFromDoc, extractTextFromTiptap, makeSlug } from "@/lib/article";

describe("article content helpers", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "heading", content: [{ type: "text", text: "Thoughtful ideas" }] },
      { type: "paragraph", content: [{ type: "text", text: "Build and share meaning." }] },
    ],
  };

  it("extracts plain text from Tiptap JSON", () => {
    expect(extractTextFromTiptap(doc)).toBe("Thoughtful ideas Build and share meaning.");
  });

  it("creates bounded excerpts and a minimum one-minute reading time", () => {
    expect(excerptFromDoc(doc, 20)).toBe("Thoughtful ideas…");
    expect(computeReadingTime(doc)).toBe(1);
  });

  it("creates a fallback slug for titles without slug characters", () => {
    expect(makeSlug("A Thoughtful Article")).toBe("a-thoughtful-article");
    expect(makeSlug("---")).toMatch(/^post-/);
  });
});
