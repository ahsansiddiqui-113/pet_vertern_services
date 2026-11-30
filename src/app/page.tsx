import { Banknote, CalendarClock, ChevronDown, Heart, Home as HomeIcon, ListChecks, MessageCircle, PawPrint, ShieldCheck, Truck, UserRound } from "lucide-react";
import { getFeaturedAreas } from "@/app/actions";
import { BookingForm } from "@/components/booking-form";
import { PeekDog3D, RunningDogs3D } from "@/components/dog3d";
import { PriceTable } from "@/components/price-table";
import { Reveal } from "@/components/reveal";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-chrome";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { getCities } from "@/lib/areas";
import { whatsappLink } from "@/lib/catalog";
import { GALLERY } from "@/lib/gallery";
import { getDict } from "@/lib/lang";
import { promosEnabled } from "@/lib/promos";
import { averageRating, REVIEWS } from "@/lib/reviews";
import { SITE_URL, WHATSAPP } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const { lang, t } = await getDict();
  const { city: cityParam } = await searchParams;
  const [areas, cities] = await Promise.all([getFeaturedAreas(), getCities()]);
  const areaChips = areas.map(({ city, area, visitFee }) => ({ city, area, visitFee }));
  const initialCity = cities.find((c) => c.city.toLowerCase() === (cityParam ?? "").toLowerCase())?.city ?? "";

  const badges = [
    { icon: HomeIcon, label: t.badges.home },
    { icon: ShieldCheck, label: t.badges.sterile },
    { icon: Truck, label: t.badges.sameDay },
    { icon: Banknote, label: t.badges.cod },
  ];
  const stepIcons = [ListChecks, CalendarClock, MessageCircle];
  const aboutIcons = [HomeIcon, Heart, Banknote];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "PawCare",
    description: "At-home pet grooming and pet food delivery.",
    url: SITE_URL,
    ...(WHATSAPP ? { telephone: `+${WHATSAPP}` } : {}),
    priceRange: "Rs",
    areaServed: cities.map((c) => ({ "@type": "City", name: c.city })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={lang} t={t} home />

      <main>
        <section className="relative overflow-hidden bg-linear-to-b from-primary/10 to-transparent">
          <PawPrint className="paw-float left-[6%] top-12 size-16" style={{ "--r": "-18deg" } as React.CSSProperties} aria-hidden="true" />
          <PawPrint className="paw-float right-[8%] top-24 size-20" style={{ "--r": "14deg", animationDelay: "-5s" } as React.CSSProperties} aria-hidden="true" />
          <PawPrint className="paw-float left-[40%] top-6 size-10" style={{ "--r": "8deg", animationDelay: "-9s" } as React.CSSProperties} aria-hidden="true" />
          <div className="relative px-4 pb-0 pt-10 text-center sm:px-8 sm:pt-16 lg:px-12">
            <h1 className="mx-auto max-w-3xl text-balance text-3xl font-extrabold leading-tight sm:text-5xl">
              {t.hero.t1} <span className="text-primary">{t.hero.t2}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground sm:text-lg">{t.hero.sub}</p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="accent" className="w-full sm:w-auto">
                <a href="#book">{t.hero.cta}</a>
              </Button>
              {WHATSAPP && (
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                  <a href={whatsappLink(WHATSAPP, "Hi PawCare, I have a question.")} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-5" /> {t.hero.wa}
                  </a>
                </Button>
              )}
            </div>
            <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {badges.map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-3 text-sm font-semibold shadow-sm">
                  <Icon className="size-6 text-primary" />
                  {label}
                </li>
              ))}
            </ul>
            <RunningDogs3D className="-mx-4 mt-6 w-[calc(100%+2rem)] sm:-mx-8 sm:w-[calc(100%+4rem)] lg:-mx-12 lg:w-[calc(100%+6rem)]" />
          </div>
        </section>

        <section id="how" className="scroll-mt-16 px-4 py-12 sm:px-8 lg:px-12">
          <Reveal>
            <h2 className="text-center text-2xl font-extrabold sm:text-3xl">{t.how.title}</h2>
            <p className="mt-1 text-center text-muted-foreground">{t.how.sub}</p>
          </Reveal>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {t.how.items.map(({ t: title, d }, i) => {
              const Icon = stepIcons[i];
              return (
                <li key={title}>
                  <Reveal delay={i * 120} className="h-full rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition-transform hover:-translate-y-1">
                    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="size-7" />
                    </span>
                    <p className="mt-1 text-sm font-bold text-accent">{t.how.step} {i + 1}</p>
                    <p className="mt-1 text-lg font-bold">{title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="prices" className="scroll-mt-16 bg-muted/60 px-4 py-12 sm:px-8 lg:px-12">
          <Reveal>
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t.prices.title}</h2>
            <p className="mb-5 text-muted-foreground">{t.prices.sub}</p>
            <PriceTable t={t} />
            <p className="mt-3 text-sm text-muted-foreground">{t.prices.note}</p>
          </Reveal>
        </section>

        <section id="book" className="scroll-mt-16 px-4 py-8 sm:px-8 lg:px-12">
          <div className="mb-2 flex items-end justify-between gap-4">
            <div>
              <h2 className="mb-1 text-2xl font-extrabold sm:text-3xl">{t.book.title}</h2>
              <p className="text-muted-foreground">{t.book.sub}</p>
            </div>
            <PeekDog3D coat="golden" className="shrink-0" />
          </div>
          <BookingForm areas={areaChips} whatsappNumber={WHATSAPP} lang={lang} promoEnabled={promosEnabled()} initialCity={initialCity} />
        </section>

        {GALLERY.length > 0 && (
          <section id="gallery" className="scroll-mt-16 px-4 py-12 sm:px-8 lg:px-12">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t.gallery.title}</h2>
            <p className="mb-6 text-muted-foreground">{t.gallery.sub}</p>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {GALLERY.map((g) => (
                <li key={g.before + g.after} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <div className="grid grid-cols-2">
                    <figure className="relative">
                      <img src={g.before} alt={`${t.gallery.before}: ${g.caption}`} loading="lazy" className="aspect-square h-full w-full object-cover" />
                      <figcaption className="absolute start-2 top-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-semibold text-white">{t.gallery.before}</figcaption>
                    </figure>
                    <figure className="relative">
                      <img src={g.after} alt={`${t.gallery.after}: ${g.caption}`} loading="lazy" className="aspect-square h-full w-full object-cover" />
                      <figcaption className="absolute start-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">{t.gallery.after}</figcaption>
                    </figure>
                  </div>
                  <p className="p-3 text-sm text-muted-foreground">{g.caption}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="about" className="scroll-mt-16 bg-muted/60 px-4 py-12 sm:px-8 lg:px-12">
          <Reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <img src="/about.svg" alt={t.about.alt} width={640} height={480} className="h-auto w-full min-w-0 rounded-3xl shadow-sm" />
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold sm:text-3xl">{t.about.title}</h2>
              <p className="mt-3 text-pretty text-muted-foreground sm:text-lg">{t.about.p}</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {t.about.items.map(({ t: title, d }, i) => {
                  const Icon = aboutIcons[i];
                  return (
                    <li key={title} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                      <Icon className="size-6 text-primary" />
                      <p className="mt-2 font-bold">{title}</p>
                      <p className="text-sm text-muted-foreground">{d}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </section>

        <section id="reviews" className="scroll-mt-16 px-4 py-12 sm:px-8 lg:px-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">{t.reviews.title}</h2>
              <p className="text-muted-foreground">{t.reviews.sub}</p>
            </div>
            {REVIEWS.length > 0 && (
              <div className="flex items-center gap-2">
                <Stars value={averageRating(REVIEWS)} />
                <span className="font-bold">{averageRating(REVIEWS).toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({REVIEWS.length} {REVIEWS.length === 1 ? t.reviews.one : t.reviews.many})</span>
              </div>
            )}
          </div>
          {REVIEWS.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {REVIEWS.map((r) => (
                <li key={r.name + r.text} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <Stars value={r.rating} />
                  <p className="mt-3 text-pretty">&ldquo;{r.text}&rdquo;</p>
                  <div className="mt-4 flex items-center gap-3">
                    {r.photo ? (
                      <img src={r.photo} alt={r.name} width={40} height={40} className="size-10 rounded-full object-cover" />
                    ) : (
                      <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="size-5" /></span>
                    )}
                    <div className="text-sm">
                      <p className="font-bold">{r.name}</p>
                      <p className="text-muted-foreground">{r.city}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <Stars value={0} className="justify-center" />
              <p className="mt-3 text-lg font-bold">{t.reviews.emptyT}</p>
              <p className="mx-auto mt-1 max-w-xl text-muted-foreground">{t.reviews.emptyD}</p>
              <Button asChild variant="accent" className="mt-4">
                <a href="#book">{t.reviews.emptyCta}</a>
              </Button>
            </div>
          )}
        </section>

        <section id="faq" className="scroll-mt-16 bg-muted/60 px-4 py-12 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t.faq.title}</h2>
            <PeekDog3D coat="brown" delay={2} className="shrink-0" />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {t.faq.items.map(({ q, a }, i) => (
              <Reveal key={q} delay={(i % 2) * 100}>
                <details className="group rounded-2xl border border-border bg-card p-4 shadow-sm open:ring-1 open:ring-primary">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                    {q}
                    <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm text-muted-foreground">{a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter t={t} cities={cities.map(({ city, slug }) => ({ city, slug }))} />
      <WhatsAppFab />
    </>
  );
}
