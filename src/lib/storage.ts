import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const UPLOAD_DIR = () => process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
export const MIME: Record<string, string> = Object.fromEntries(Object.entries(TYPES).map(([m, e]) => [e, m]));

/** Save an uploaded image on the server's disk and return its public address (/media/...). */
export async function saveImage(file: File) {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Use a JPG, PNG, WebP, GIF or AVIF image");
  if (file.size > 8 * 1024 * 1024) throw new Error("Pick an image under 8 MB");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  await mkdir(UPLOAD_DIR(), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR(), name), Buffer.from(await file.arrayBuffer()));
  return `/media/${name}`;
}
