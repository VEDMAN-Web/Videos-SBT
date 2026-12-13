import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connect } from "@/lib/drive";
import { SITE } from "@/lib/seo";

export async function GET(req: NextRequest) {
  await requireAdmin();
  const p = req.nextUrl.searchParams;
  const back = (q: string) => { const r = NextResponse.redirect(`${SITE()}/admin/settings?${q}`); r.cookies.delete({ name: "sbv_drive_state", path: "/admin/drive" }); return r; };
  if (p.get("error")) return back(`drive=error&msg=${encodeURIComponent("Google access was not allowed.")}`);
  if (!p.get("code") || p.get("state") !== req.cookies.get("sbv_drive_state")?.value) return back(`drive=error&msg=${encodeURIComponent("Sign-in expired. Press Connect again.")}`);
  try { await connect(p.get("code")!); return back("drive=connected"); }
  catch (e) { return back(`drive=error&msg=${encodeURIComponent((e as Error).message)}`); }
}
