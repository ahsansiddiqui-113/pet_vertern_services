import "server-only";
import { getDb } from "@/db";
import { serviceAreas } from "@/db/schema";
import { slugify } from "./site";

/** Featured areas grouped by city, with URL slugs. */
export async function getCities() {
  const db = await getDb();
  const rows = (await db.select().from(serviceAreas).orderBy(serviceAreas.city, serviceAreas.area)).filter((a) => a.isFeatured);
  const byCity = new Map<string, { city: string; slug: string; areas: { area: string; visitFee: number }[] }>();
  for (const r of rows) {
    const slug = slugify(r.city);
    if (!slug) continue;
    const entry = byCity.get(slug) ?? { city: r.city, slug, areas: [] };
    entry.areas.push({ area: r.area, visitFee: r.visitFee });
    byCity.set(slug, entry);
  }
  return [...byCity.values()];
}
