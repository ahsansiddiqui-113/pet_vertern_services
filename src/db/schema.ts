import { index, integer, jsonb, pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const BOOKING_STATUSES = ["new", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type SelectedService = {
  id: string;
  label: string;
  group: "grooming" | "vet"; // "vet" kept only so old rows still type-check
  price: number;
};

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    referenceCode: text("reference_code").notNull().unique(),
    city: text("city").notNull(),
    area: text("area").notNull(),
    address: text("address").notNull(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    petSpecies: text("pet_species").notNull(),
    petSize: text("pet_size").notNull(), // cat | small_dog | medium_dog | large_dog | other
    petNotes: text("pet_notes").notNull().default(""),
    selectedServices: jsonb("selected_services").$type<SelectedService[]>().notNull().default([]),
    foodOrderNotes: text("food_order_notes").notNull().default(""),
    preferredDate: text("preferred_date").notNull(), // YYYY-MM-DD
    timeWindow: text("time_window").notNull(), // morning | afternoon | evening
    estimatedTotal: integer("estimated_total").notNull().default(0),
    promoCode: text("promo_code").notNull().default(""),
    discountAmount: integer("discount_amount").notNull().default(0),
    isPaid: boolean("is_paid").notNull().default(false),
    paymentMethod: text("payment_method").notNull(), // cod | online
    status: text("status").$type<BookingStatus>().notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("bookings_status_idx").on(t.status), index("bookings_city_area_idx").on(t.city, t.area)],
);

export const serviceAreas = pgTable("service_areas", {
  id: serial("id").primaryKey(),
  city: text("city").notNull(),
  area: text("area").notNull(),
  visitFee: integer("visit_fee").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(true),
});

export type Booking = typeof bookings.$inferSelect;
export type ServiceArea = typeof serviceAreas.$inferSelect;
