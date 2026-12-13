import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { startUpload } from "@/lib/drive";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { name, size, type } = (await req.json()) as { name: string; size: number; type: string };
    if (!name || !(size > 0)) return NextResponse.json({ error: "Pick a video file" }, { status: 400 });
    if (type && !type.startsWith("video/")) return NextResponse.json({ error: "That file is not a video" }, { status: 400 });
    return NextResponse.json({ url: await startUpload(name, size, type || "video/mp4") });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 500 }); }
}
