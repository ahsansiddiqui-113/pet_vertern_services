"use server";

import { after } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { getDb } from "@/db";
import { bookings, serviceAreas } from "@/db/schema";
import { CATALOG, computeTotal, FOOD_OPTIONS, normalizePhone, SPECIES, TIME_WINDOWS, type PetSize } from "@/lib/catalog";
import { bookingText, notifyNewBooking } from "@/lib/notify";
import { promoPercent } from "@/lib/promos";

const todayISO = () => new Date().toISOString().slice(0, 10);

const Input = z.object({
  serviceIds: z.array(z.string()).max(CATALOG.length),
  foodItems: z.array(z.enum(FOOD_OPTIONS)).max(10),
  foodNotes: z.string().trim().max(500),
  city: z.string().trim().min(2, "Enter your city").max(80),
  area: z.string().trim().min(2, "Enter your area / sector").max(80),
  address: z.string().trim().min(5, "Enter your full street address").max(300),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  timeWindow: z.enum(TIME_WINDOWS.map((w) => w.id) as [string, ...string[]]),
  species: z.enum(SPECIES),
  petSize: z.enum(["cat", "small_dog", "medium_dog", "large_dog", "other"]),
  petNotes: z.string().trim().max(500),
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().min(7, "Enter a valid phone / WhatsApp number").max(20),
  payment: z.enum(["cod", "online"]),
  promo: z.string().trim().max(24).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export type BookingResult =
  | {
      ok: true;
      referenceCode: string;
      total: number;
      items: { label: string; price: number }[];
      visitFee: number;
      discount: number;
      promoCode: string;
      foodSummary: string;
      whatsappText: string;
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newRef = () => "PC-" + Array.from({ length: 6 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join("");

export async function checkPromo(code: string): Promise<{ valid: boolean; percent: number }> {
  const percent = promoPercent(String(code ?? "").slice(0, 24));
  return { valid: percent > 0, percent };
}

export async function createBooking(raw: unknown): Promise<BookingResult> {
  const parsed = Input.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const d = parsed.data;
  if (d.website) return { ok: false, error: "Could not submit." };

  const foodNotes = [d.foodItems.join(", "), d.foodNotes].filter(Boolean).join(" — ");
  const validIds = d.serviceIds.filter((id) => CATALOG.some((s) => s.id === id));
  if (validIds.length === 0 && !foodNotes) {
    return { ok: false, error: "Choose at least one service or add a food/supplies item." };
  }
  if (d.date < todayISO()) {
    return { ok: false, error: "Please pick a valid date.", fieldErrors: { date: "Pick today or a future date" } };
  }

  const db = await getDb();
  const areas = await db.select().from(serviceAreas);
  const match = areas.find(
    (a) => a.city.toLowerCase() === d.city.toLowerCase() && a.area.toLowerCase() === d.area.toLowerCase(),
  );
  const { items, visitFee, total: gross } = computeTotal(validIds, d.petSize as PetSize, match?.visitFee ?? 0);

  // Promo applies to the services subtotal only (not the visit fee). Invalid codes are rejected, not ignored.
  let promoCode = "";
  let discount = 0;
  if (d.promo) {
    const pct = promoPercent(d.promo);
    if (pct === 0) return { ok: false, error: "That promo code isn't valid.", fieldErrors: { promo: "Invalid promo code" } };
    promoCode = d.promo.trim().toUpperCase();
    discount = Math.round(((gross - visitFee) * pct) / 100);
  }
  const total = gross - discount;

  let booking;
  for (let attempt = 0; attempt < 5 && !booking; attempt++) {
    try {
      [booking] = await db
        .insert(bookings)
        .values({
          referenceCode: newRef(),
          city: d.city,
          area: d.area,
          address: d.address,
          customerName: d.name,
          phone: normalizePhone(d.phone, process.env.DEFAULT_COUNTRY_CODE ?? "92"),
          petSpecies: d.species,
          petSize: d.petSize,
          petNotes: d.petNotes,
          selectedServices: items,
          foodOrderNotes: foodNotes,
          preferredDate: d.date,
          timeWindow: d.timeWindow,
          estimatedTotal: total,
          promoCode,
          discountAmount: discount,
          paymentMethod: d.payment,
        })
        .returning();
    } catch (e) {
      if (attempt === 4) throw e; // unique-code collisions retry; persistent failure surfaces
    }
  }
  if (!booking) return { ok: false, error: "Could not save your booking. Please try again." };

  const saved = booking;
  after(() => notifyNewBooking(saved));

  return {
    ok: true,
    referenceCode: saved.referenceCode,
    total,
    items: items.map((i) => ({ label: i.label, price: i.price })),
    visitFee,
    discount,
    promoCode,
    foodSummary: foodNotes,
    whatsappText: bookingText(saved).replace("New PawCare booking", "Hi PawCare, please confirm my booking"),
  };
}

export async function getFeaturedAreas() {
  const db = await getDb();
  return (await db.select().from(serviceAreas)).filter((a) => a.isFeatured);
}
