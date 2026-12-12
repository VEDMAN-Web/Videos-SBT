import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "sbv_admin";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET || "");

export async function createSession() {
  const token = await new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function verifyToken(token?: string) {
  if (!token || !process.env.SESSION_SECRET) return false;
  try { await jwtVerify(token, key()); return true; } catch { return false; }
}

export async function isAdmin() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}

/** Call at the top of every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in");
}

export const SESSION_COOKIE = COOKIE;
