import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const UPLOAD_DIR = () => process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
export const MIME: Record<string, string> = Object.fromEntries(Object.entries(TYPES).map(([m, e]) => [e, m]));

async function store(buf: Buffer, type: string) {
  const ext = TYPES[type];
  if (!ext) throw new Error("Use a JPG, PNG, WebP, GIF or AVIF image");
  if (buf.length > 8 * 1024 * 1024) throw new Error("Pick an image under 8 MB");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  await mkdir(UPLOAD_DIR(), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR(), name), buf);
  return `/media/${name}`;
}

/** Save an uploaded image on the server's disk and return its public address (/media/...). */
export async function saveImage(file: File) {
  if (!TYPES[file.type]) throw new Error("Use a JPG, PNG, WebP, GIF or AVIF image");
  if (file.size > 8 * 1024 * 1024) throw new Error("Pick an image under 8 MB");
  return store(Buffer.from(await file.arrayBuffer()), file.type);
}

/** Download an image from a public link (e.g. a thumbnail link in a CSV) and keep our own copy. Google Drive share links work too. */
export async function saveImageFromUrl(raw: string) {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { throw new Error("Not a valid link"); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[)/.test(u.hostname)) throw new Error("Not a public link");
  const drive = u.hostname === "drive.google.com" && (u.pathname.match(/\/file\/d\/([\w-]{10,})/)?.[1] || u.searchParams.get("id"));
  const src = drive ? `https://drive.google.com/thumbnail?id=${drive}&sz=w1920` : u.href;
  const r = await fetch(src, { signal: AbortSignal.timeout(12000), redirect: "follow" });
  if (!r.ok) throw new Error(`Image link answered ${r.status}`);
  const type = (r.headers.get("content-type") || "").split(";")[0].trim();
  if (!TYPES[type]) throw new Error(drive ? "Drive image is not shared as 'Anyone with the link'" : "That link is not an image");
  const len = Number(r.headers.get("content-length") || 0);
  if (len > 8 * 1024 * 1024) throw new Error("Image is over 8 MB");
  return store(Buffer.from(await r.arrayBuffer()), type);
}
