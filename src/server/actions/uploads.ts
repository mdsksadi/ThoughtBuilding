"use server";

import { auth } from "@/lib/auth";
import { saveLocalImage } from "@/lib/uploads";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string };

export async function uploadCoverImage(formData: FormData): Promise<ActionResult<{ path: string }>> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized." };
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Please choose an image file." };
  try {
    const path = await saveLocalImage(file, "uploads/covers");
    if (!path) return { ok: false, error: "No file uploaded." };
    return { ok: true, data: { path }, message: "Image uploaded." };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Upload failed." };
  }
}
