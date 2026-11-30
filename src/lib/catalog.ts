// Pure data + pricing helpers. Safe to import from client and server.
export type PetSize = "cat" | "small_dog" | "medium_dog" | "large_dog" | "other";

export const PET_SIZES: { id: PetSize; label: string }[] = [
  { id: "cat", label: "Cat" },
  { id: "small_dog", label: "Small Dog" },
  { id: "medium_dog", label: "Medium Dog" },
  { id: "large_dog", label: "Large Dog" },
];

/** Photo shown for each pet size (files live in /public/pets). */
export const PET_SIZE_IMG: Record<string, string> = {
  cat: "/pets/cat.jpg",
  small_dog: "/pets/small-dog.jpg",
  medium_dog: "/pets/medium-dog.jpg",
  large_dog: "/pets/large-dog.jpg",
};

export const SPECIES =["Dog", "Cat", "Bird", "Rabbit", "Other"] as const;

type Price = number | Record<Exclude<PetSize, "other">, number>;

export type CatalogService = {
  id: string;
  group: "grooming";
  label: string;
  desc: string;
  price: Price; // PKR; per-size map for grooming
};

export const CATALOG: CatalogService[] = [
  { id: "groom_bath", group: "grooming", label: "Hygienic Bath & Blow-Dry", desc: "Shampoo, rinse, blow-dry", price: { cat: 1100, small_dog: 1600, medium_dog: 1900, large_dog: 2200 } },
  { id: "groom_nail_ear", group: "grooming", label: "Nail & Ear Cleaning", desc: "Trim, file and gentle ear clean", price: { cat: 700, small_dog: 700, medium_dog: 900, large_dog: 1100 } },
  { id: "groom_tick_flea", group: "grooming", label: "Tick / Flea Treatment", desc: "Safe flea & tick treatment", price: { cat: 1000, small_dog: 1200, medium_dog: 1400, large_dog: 1600 } },
  { id: "groom_haircut", group: "grooming", label: "Full Haircut", desc: "Breed-appropriate cut & finish", price: { cat: 1300, small_dog: 1300, medium_dog: 1800, large_dog: 2400 } },
];

export const FOOD_OPTIONS = ["Dry Food", "Wet Food", "Cat Litter"] as const;

export const TIME_WINDOWS = [
  { id: "morning", label: "Morning", range: "10am–1pm" },
  { id: "afternoon", label: "Afternoon", range: "2pm–5pm" },
  { id: "evening", label: "Evening", range: "6pm–9pm" },
] as const;

export const PAYMENT_METHODS = [
  { id: "cod", label: "Cash After Service / COD" },
  { id: "online", label: "Online / Bank Transfer" },
] as const;

export function servicePrice(s: CatalogService, size: PetSize): number {
  if (typeof s.price === "number") return s.price;
  // "other" pets are quoted as small-dog tier; confirmed on WhatsApp.
  return s.price[size === "other" ? "small_dog" : size];
}

export function computeTotal(ids: string[], size: PetSize, visitFee = 0) {
  const items = CATALOG.filter((s) => ids.includes(s.id)).map((s) => ({
    id: s.id,
    label: s.label,
    group: s.group,
    price: servicePrice(s, size),
  }));
  const hasHomeVisit = items.length > 0;
  const fee = hasHomeVisit ? visitFee : 0;
  return { items, visitFee: fee, total: items.reduce((a, i) => a + i.price, 0) + fee };
}

export const money = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function normalizePhone(raw: string, cc = "92") {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = cc + d.slice(1);
  return d;
}
