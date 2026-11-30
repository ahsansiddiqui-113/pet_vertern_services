import "server-only";
import type { Booking } from "@/db/schema";
import { money, TIME_WINDOWS } from "./catalog";

export function bookingText(b: Booking) {
  const win = TIME_WINDOWS.find((w) => w.id === b.timeWindow);
  const lines = [
    `New PawCare booking ${b.referenceCode}`,
    `${b.customerName} · ${b.phone}`,
    `${b.area}, ${b.city} — ${b.address}`,
    `${b.petSpecies} (${b.petSize.replace("_", " ")})${b.petNotes ? ` — ${b.petNotes}` : ""}`,
    `Services: ${b.selectedServices.map((s) => s.label).join(", ") || "none"}`,
    b.foodOrderNotes ? `Food/supplies: ${b.foodOrderNotes}` : "",
    `When: ${b.preferredDate}, ${win ? `${win.label} ${win.range}` : b.timeWindow}`,
    b.promoCode ? `Promo: ${b.promoCode} (−${money(b.discountAmount)})` : "",
    `Est. total: ${money(b.estimatedTotal)} (${b.paymentMethod === "cod" ? "COD" : "Online"})`,
  ];
  return lines.filter(Boolean).join("\n");
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export type NotifyResult = { channel: "webhook" | "email"; ok: boolean; detail: string };

/** Sends to every configured channel. Never throws. Returns one result per channel. */
export async function sendNotifications(subject: string, text: string, payload?: unknown): Promise<NotifyResult[]> {
  const jobs: Promise<NotifyResult>[] = [];

  const hook = process.env.BOOKING_WEBHOOK_URL;
  if (hook) {
    jobs.push(
      fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        // `text` works for Slack, `content` for Discord; Zapier/n8n can read `booking`.
        body: JSON.stringify({ text, content: text, booking: payload }),
        signal: AbortSignal.timeout(8000),
      }).then(
        (r) => ({ channel: "webhook" as const, ok: r.ok, detail: r.ok ? "Sent" : `HTTP ${r.status}` }),
        (e) => ({ channel: "webhook" as const, ok: false, detail: String(e?.message ?? e) }),
      ),
    );
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  if (key && to) {
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: process.env.NOTIFY_EMAIL_FROM ?? "PawCare <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()),
          subject,
          html: `<pre style="font:14px/1.5 system-ui">${esc(text)}</pre>`,
        }),
        signal: AbortSignal.timeout(8000),
      }).then(
        async (r) => ({ channel: "email" as const, ok: r.ok, detail: r.ok ? "Sent" : `HTTP ${r.status} ${(await r.text()).slice(0, 160)}` }),
        (e) => ({ channel: "email" as const, ok: false, detail: String(e?.message ?? e) }),
      ),
    );
  }

  const results = await Promise.all(jobs);
  for (const r of results) if (!r.ok) console.error(`[notify] ${r.channel} failed: ${r.detail}`);
  return results;
}

/** Best-effort alert for a new booking, so a failing provider can't lose a booking. */
export async function notifyNewBooking(b: Booking) {
  await sendNotifications(`New booking ${b.referenceCode} — ${b.area}, ${b.city}`, bookingText(b), b);
}
