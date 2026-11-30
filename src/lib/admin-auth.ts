import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "pawcare_admin";

const digest = (s: string) => createHash("sha256").update(`pawcare-admin:${s}`).digest();

export function secretConfigured() {
  return !!process.env.ADMIN_SECRET;
}

export function passwordMatches(input: string) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return false;
  return timingSafeEqual(digest(input), digest(secret));
}

export async function setAdminCookie() {
  const jar = await cookies();
  jar.set(COOKIE, digest(process.env.ADMIN_SECRET!).toString("hex"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearAdminCookie() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const expected = digest(secret).toString("hex");
  return v.length === expected.length && timingSafeEqual(Buffer.from(v), Buffer.from(expected));
}
