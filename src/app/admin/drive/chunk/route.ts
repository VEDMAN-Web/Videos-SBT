import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sendChunk } from "@/lib/drive";

export const maxDuration = 120;

/** One 8 MB piece of a video on its way to Google Drive. */
export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const url = req.headers.get("x-upload-url") || "", range = req.headers.get("x-content-range") || "";
    if (!/^bytes \d+-\d+\/\d+$/.test(range)) return NextResponse.json({ error: "Bad range" }, { status: 400 });
    return NextResponse.json(await sendChunk(url, range, await req.arrayBuffer()));
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 500 }); }
}
