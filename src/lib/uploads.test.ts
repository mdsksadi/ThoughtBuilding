import { describe, expect, it } from "vitest";
import { detectedImageExtension } from "@/lib/uploads";

describe("uploaded image content detection", () => {
  it("recognizes supported image signatures", () => {
    expect(detectedImageExtension(Uint8Array.from([0xff, 0xd8, 0xff, 0x00]))).toBe("jpg");
    expect(detectedImageExtension(Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe("png");
    expect(detectedImageExtension(new TextEncoder().encode("GIF89a"))).toBe("gif");
    const webp = new Uint8Array(12);
    webp.set(new TextEncoder().encode("RIFF"), 0);
    webp.set(new TextEncoder().encode("WEBP"), 8);
    expect(detectedImageExtension(webp)).toBe("webp");
  });

  it("rejects unknown or spoofed file content", () => {
    expect(detectedImageExtension(new TextEncoder().encode("<svg></svg>"))).toBeNull();
    expect(detectedImageExtension(Uint8Array.from([0, 1, 2, 3]))).toBeNull();
  });
});
