import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { finishUpload } from "@/lib/drive";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { id } = (await req.json()) as { id: string };
    return NextResponse.json({ link: await finishUpload(id) });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 500 }); }
}
