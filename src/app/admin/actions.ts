"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { BOOKING_STATUSES, bookings, serviceAreas, type BookingStatus } from "@/db/schema";
import { clearAdminCookie, isAdmin, passwordMatches, secretConfigured, setAdminCookie } from "@/lib/admin-auth";
import { sendNotifications } from "@/lib/notify";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  if (!secretConfigured()) return { error: "ADMIN_SECRET is not set on the server." };
  const pw = String(formData.get("password") ?? "");
  if (!passwordMatches(pw)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "Wrong password." };
  }
  await setAdminCookie();
  redirect("/admin");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/admin/login");
}

export async function setStatus(id: number, status: BookingStatus) {
  await requireAdmin();
  if (!BOOKING_STATUSES.includes(status)) return;
  const db = await getDb();
  await db.update(bookings).set({ status }).where(eq(bookings.id, id));
  revalidatePath("/admin");
}

export async function togglePaid(id: number, isPaid: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(bookings).set({ isPaid }).where(eq(bookings.id, id));
  revalidatePath("/admin");
}

/** Sends a test alert through every configured channel so you can check email/webhook setup. */
export async function sendTestNotification(): Promise<{ lines: string[] }> {
  await requireAdmin();
  const results = await sendNotifications(
    "PawCare test notification",
    "✅ This is a test notification from your PawCare admin. If you can read this, booking alerts are working.",
    { test: true },
  );
  if (results.length === 0) {
    return { lines: ["No channel is configured. Set RESEND_API_KEY + NOTIFY_EMAIL_TO and/or BOOKING_WEBHOOK_URL, then restart the server."] };
  }
  return { lines: results.map((r) => `${r.channel}: ${r.ok ? "✅ sent" : `❌ ${r.detail}`}`) };
}

export async function addArea(formData: FormData) {
  await requireAdmin();
  const city = String(formData.get("city") ?? "").trim().slice(0, 80);
  const area = String(formData.get("area") ?? "").trim().slice(0, 80);
  const fee = Math.max(0, Math.min(100000, parseInt(String(formData.get("visitFee") ?? "0"), 10) || 0));
  if (city.length < 2 || area.length < 2) return;
  const db = await getDb();
  await db.insert(serviceAreas).values({ city, area, visitFee: fee });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function toggleArea(id: number, isFeatured: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(serviceAreas).set({ isFeatured }).where(eq(serviceAreas.id, id));
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function removeArea(id: number) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(serviceAreas).where(eq(serviceAreas.id, id));
  revalidatePath("/admin");
  revalidatePath("/");
}
