import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const ALLOWED_FOLDERS = new Set(["uploads", "uploads/avatars", "uploads/covers"]);
const MAX_UPLOAD_BYTES = Math.min(
  10 * 1024 * 1024,
  Math.max(1, Number(process.env.MAX_UPLOAD_SIZE_MB) || 5) * 1024 * 1024,
);

export function detectedImageExtension(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) return "png";
  if (bytes.length >= 6) {
    const signature = new TextDecoder().decode(bytes.slice(0, 6));
    if (signature === "GIF87a" || signature === "GIF89a") return "gif";
  }
  if (bytes.length >= 12) {
    const riff = new TextDecoder().decode(bytes.slice(0, 4));
    const webp = new TextDecoder().decode(bytes.slice(8, 12));
    if (riff === "RIFF" && webp === "WEBP") return "webp";
  }
  return null;
}

export async function saveLocalImage(file: File, folder = "uploads") {
  if (!file || file.size === 0) return null;
  if (!ALLOWED_FOLDERS.has(folder)) throw new Error("Unsupported upload folder.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(`Image is too large (max ${Math.floor(MAX_UPLOAD_BYTES / 1024 / 1024)}MB).`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detectedImageExtension(bytes);
  if (!ext || ALLOWED.get(file.type) !== ext) {
    throw new Error("Image content does not match a supported JPG, PNG, WEBP, or GIF file.");
  }
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes, { flag: "wx" });
  return `/${folder}/${name}`;
}
