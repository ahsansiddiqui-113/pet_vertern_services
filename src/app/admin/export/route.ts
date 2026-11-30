import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { bookingWhere } from "@/lib/admin-query";

export const dynamic = "force-dynamic";

/** Neutralise spreadsheet formulas (=, +, -, @) and quote every cell. */
function cell(v: unknown) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const sp = new URL(req.url).searchParams;
  const db = await getDb();
  const rows = await db
    .select()
    .from(bookings)
    .where(bookingWhere({ q: sp.get("q") ?? "", status: sp.get("status") ?? "", when: sp.get("when") ?? "" }))
    .orderBy(desc(bookings.createdAt));

  const head = ["Reference", "Created", "Status", "Paid", "Name", "Phone", "City", "Area", "Address", "Species", "Size", "Pet notes", "Services", "Food/supplies", "Date", "Time window", "Promo", "Discount", "Total", "Payment method"];
  const lines = [head.map(cell).join(",")];
  for (const b of rows) {
    lines.push(
      [
        b.referenceCode, b.createdAt.toISOString(), b.status, b.isPaid ? "yes" : "no", b.customerName, b.phone, b.city, b.area, b.address,
        b.petSpecies, b.petSize, b.petNotes, b.selectedServices.map((s) => s.label).join("; "), b.foodOrderNotes, b.preferredDate, b.timeWindow,
        b.promoCode, b.discountAmount, b.estimatedTotal, b.paymentMethod,
      ].map(cell).join(","),
    );
  }
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="pawcare-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
