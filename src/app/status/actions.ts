"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { normalizePhone } from "@/lib/catalog";

export type StatusResult =
  | { ok: true; referenceCode: string; status: string; date: string; timeWindow: string; city: string; area: string; services: string[]; total: number; isPaid: boolean }
  | { ok: false; error: "not_found" | "too_many" };

// Tiny in-memory throttle (per server instance): 8 lookups per minute per client.
const hits = new Map<string, number[]>();

export async function lookupBooking(refRaw: string, phoneRaw: string): Promise<StatusResult> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 8) return { ok: false, error: "too_many" };
  hits.set(ip, [...recent, now]);

  const ref = String(refRaw ?? "").trim().toUpperCase().slice(0, 16);
  const phone = normalizePhone(String(phoneRaw ?? "").slice(0, 24), process.env.DEFAULT_COUNTRY_CODE ?? "92");
  if (!ref || phone.length < 7) return { ok: false, error: "not_found" };

  const db = await getDb();
  const [b] = await db.select().from(bookings).where(and(eq(bookings.referenceCode, ref), eq(bookings.phone, phone))).limit(1);
  if (!b) {
    await new Promise((r) => setTimeout(r, 400)); // slow down guessing
    return { ok: false, error: "not_found" };
  }
  // Deliberately omit name, address and notes: only what the customer needs.
  return {
    ok: true,
    referenceCode: b.referenceCode,
    status: b.status,
    date: b.preferredDate,
    timeWindow: b.timeWindow,
    city: b.city,
    area: b.area,
    services: b.selectedServices.map((s) => s.label),
    total: b.estimatedTotal,
    isPaid: b.isPaid,
  };
}
