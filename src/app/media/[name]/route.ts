import { readFile } from "fs/promises";
import path from "path";
import { MIME, UPLOAD_DIR } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const m = /^[\w-]+\.(jpg|png|webp|gif|avif)$/.exec(name);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(path.join(UPLOAD_DIR(), name));
    return new Response(new Uint8Array(body), { headers: { "Content-Type": MIME[m[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
