import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { requireAdmin } from "@/lib/auth";
import { authUrl, driveConfigured } from "@/lib/drive";
import { SITE } from "@/lib/seo";

export async function GET() {
  await requireAdmin();
  if (!driveConfigured()) return NextResponse.redirect(`${SITE()}/admin/settings?drive=error&msg=${encodeURIComponent("Google keys are not set on the server yet.")}`);
  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(authUrl(state));
  res.cookies.set("sbv_drive_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/admin/drive", maxAge: 600 });
  return res;
}
