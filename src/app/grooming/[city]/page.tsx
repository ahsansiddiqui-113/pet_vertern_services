import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { PriceTable } from "@/components/price-table";
import { Button } from "@/components/ui/button";
import { getCities } from "@/lib/areas";
import { money } from "@/lib/catalog";
import { getDict } from "@/lib/lang";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

async function findCity(slug: string) {
  return (await getCities()).find((c) => c.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city: slug } = await params;
  const c = await findCity(slug);
  if (!c) return { title: "Not found" };
  const title = `At-Home Pet Grooming in ${c.city}`;
  const description = `Book at-home pet grooming in ${c.city}: bath & blow-dry, nail & ear cleaning, flea & tick treatment and haircuts, plus same-day pet food delivery. Cash on delivery available.`;
  return { title, description, alternates: { canonical: `/grooming/${c.slug}` }, openGraph: { title, description, url: `/grooming/${c.slug}` } };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const c = await findCity(slug);
  if (!c) notFound();
  const { t } = await getDict();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `PawCare — ${c.city}`,
    url: `${SITE_URL}/grooming/${c.slug}`,
    priceRange: "Rs",
    areaServed: [{ "@type": "City", name: c.city }, ...c.areas.map((a) => ({ "@type": "Place", name: `${a.area}, ${c.city}` }))],
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">At-home pet grooming in {c.city}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          PawCare comes to your door in {c.city}. Choose a bath, nail &amp; ear cleaning, flea &amp; tick treatment or a full haircut, add pet food to the same visit, and pay cash after the service.
        </p>
        <Button asChild size="lg" variant="accent" className="mt-5">
          <a href={`/?city=${encodeURIComponent(c.city)}#book`}>Book a visit in {c.city}</a>
        </Button>

        <h2 className="mb-3 mt-10 text-2xl font-bold">Areas we serve in {c.city}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.areas.map((a) => (
            <li key={a.area} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm">
              <MapPin className="size-5 shrink-0 text-primary" />
              <span className="flex-1 font-semibold">{a.area}</span>
              <span className="text-xs text-muted-foreground">{a.visitFee > 0 ? `${money(a.visitFee)} visit fee` : "No visit fee"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">Not listed? Type your area in the booking form and we&apos;ll confirm availability on WhatsApp.</p>

        <h2 className="mb-3 mt-10 text-2xl font-bold">Prices</h2>
        <PriceTable t={t} />
        <p className="mt-3 text-sm text-muted-foreground">{t.prices.note}</p>
      </div>
    </PageShell>
  );
}
