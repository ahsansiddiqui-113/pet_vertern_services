import "server-only";
import { and, eq, ilike, or } from "drizzle-orm";
import { BOOKING_STATUSES, bookings, type BookingStatus } from "@/db/schema";

/** Today's date (YYYY-MM-DD) in the business time zone (default Pakistan). */
export function todayLocal() {
  const tz = process.env.BUSINESS_TZ || "Asia/Karachi";
  return new Date().toLocaleDateString("en-CA", { timeZone: tz });
}

export type AdminFilter = { q?: string; status?: string; when?: string };

export function bookingWhere({ q = "", status = "", when = "" }: AdminFilter) {
  const term = q.trim().replace(/[%_\\]/g, "\\$&");
  const filters = [
    term ? or(ilike(bookings.city, `%${term}%`), ilike(bookings.area, `%${term}%`)) : undefined,
    BOOKING_STATUSES.includes(status as BookingStatus) ? eq(bookings.status, status as BookingStatus) : undefined,
    when === "today" ? eq(bookings.preferredDate, todayLocal()) : undefined,
  ].filter((f) => f !== undefined);
  return and(...filters);
}
