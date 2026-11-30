import type { MetadataRoute } from "next";
import { getCities } from "@/lib/areas";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let cities: { slug: string }[] = [];
  try {
    cities = await getCities();
  } catch {
    // database not reachable (e.g. at build time): still serve the static pages
  }
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...cities.map((c) => ({ url: `${SITE_URL}/grooming/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
