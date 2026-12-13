import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const AD_SOURCES = /^(meta|facebook|fb|ig|instagram)$/i;

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  if (pathname === "/") {
    const fromAd = AD_SOURCES.test(searchParams.get("utm_source") || "") || searchParams.has("fbclid");
    if (!fromAd && req.cookies.get("sbv_ad")?.value !== "1") return NextResponse.next();
    // Behind nginx the app itself speaks plain http. nextUrl says https (from X-Forwarded-Proto), and Next would then
    // treat the rewrite as an outside https site and fail, so point it at the same host over http.
    const target = req.nextUrl.clone();
    target.pathname = "/lp/ad";
    target.protocol = "http:";
    const res = NextResponse.rewrite(target);
    if (fromAd) res.cookies.set("sbv_ad", "1", { maxAge: 60 * 60 * 24 * 7, sameSite: "lax", secure: true, path: "/" });
    return res;
  }
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  const token = req.cookies.get("sbv_admin")?.value;
  let ok = false;
  if (token && process.env.SESSION_SECRET) {
    try { await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET)); ok = true; } catch {}
  }
  if (!ok) {
    // Behind nginx, req.url carries the internal address, so build the link from the public host.
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host;
    const proto = req.headers.get("x-forwarded-proto") || "https";
    return NextResponse.redirect(`${proto}://${host}/admin/login`);
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/", "/admin/:path*"] };
