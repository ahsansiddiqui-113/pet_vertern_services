"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Check, CheckCircle2, Dog, MapPin, MessageCircle, Scissors, ShoppingBag, Tag } from "lucide-react";
import { checkPromo, createBooking, type BookingResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import {
  CATALOG,
  computeTotal,
  FOOD_OPTIONS,
  money,
  PAYMENT_METHODS,
  PET_SIZES,
  PET_SIZE_IMG,
  servicePrice,
  SPECIES,
  TIME_WINDOWS,
  whatsappLink,
  type PetSize,
} from "@/lib/catalog";
import { DICTS, fmt, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Area = { city: string; area: string; visitFee: number };
type Errors = Record<string, string>;
type Saved = { name: string; phone: string; address: string; city: string; area: string; species: string; breedAge: string; petSize: PetSize };

const STORE_KEY = "pawcare_customer";
const readSaved = (): Saved | null => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
};

function Section({ n, icon, title, children, className }: { n: number; icon: React.ReactNode; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6", className)}>
      <h3 className="mb-4 flex items-center gap-3 text-lg font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-primary text-sm text-primary-foreground">{n}</span>
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
      </h3>
      {children}
    </section>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function BookingForm({
  areas,
  whatsappNumber,
  lang,
  promoEnabled,
  initialCity,
}: {
  areas: Area[];
  whatsappNumber: string;
  lang: Lang;
  promoEnabled: boolean;
  initialCity: string;
}) {
  const T = DICTS[lang];
  const t = T.form;
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [foodItems, setFoodItems] = useState<string[]>([]);
  const [foodNotes, setFoodNotes] = useState("");
  const [petSize, setPetSize] = useState<PetSize>("small_dog");
  const [species, setSpecies] = useState<(typeof SPECIES)[number]>("Dog");
  const [breedAge, setBreedAge] = useState("");
  const [petNotes, setPetNotes] = useState("");
  const [city, setCity] = useState(initialCity);
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [timeWindow, setTimeWindow] = useState<string>("morning");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const [promoCode, setPromoCode] = useState("");
  const [promoPct, setPromoPct] = useState(0);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [remember, setRemember] = useState(true);
  const [hasSaved, setHasSaved] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<Extract<BookingResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();
  const [promoPending, startPromo] = useTransition();

  useEffect(() => {
    const d = new Date();
    const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    setMinDate(iso);
    setDate(iso);
    const s = readSaved();
    if (s) {
      setHasSaved(true);
      setName(s.name ?? "");
      setPhone(s.phone ?? "");
      setAddress(s.address ?? "");
      if (!initialCity) {
        setCity(s.city ?? "");
        setArea(s.area ?? "");
      }
      if (SPECIES.includes(s.species as never)) setSpecies(s.species as (typeof SPECIES)[number]);
      setBreedAge(s.breedAge ?? "");
      if (PET_SIZES.some((p) => p.id === s.petSize)) setPetSize(s.petSize);
    }
  }, [initialCity]);

  const visitFee = useMemo(
    () => areas.find((a) => a.city.toLowerCase() === city.trim().toLowerCase() && a.area.toLowerCase() === area.trim().toLowerCase())?.visitFee ?? 0,
    [areas, city, area],
  );
  const { visitFee: fee, total: gross } = useMemo(() => computeTotal(serviceIds, petSize, visitFee), [serviceIds, petSize, visitFee]);
  const discount = Math.round(((gross - fee) * promoPct) / 100);
  const total = gross - discount;

  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  function applyPromo() {
    const code = promoCode.trim();
    if (!code) return;
    startPromo(async () => {
      const r = await checkPromo(code);
      setPromoPct(r.valid ? r.percent : 0);
      setPromoMsg(r.valid ? { ok: true, text: fmt(t.promoOk, { n: r.percent }) } : { ok: false, text: t.promoBad });
    });
  }

  function clearSaved() {
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {}
    setHasSaved(false);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    startTransition(async () => {
      const res = await createBooking({
        serviceIds,
        foodItems,
        foodNotes,
        city,
        area,
        address,
        date,
        timeWindow,
        species,
        petSize,
        petNotes: [breedAge.trim(), petNotes.trim()].filter(Boolean).join(" — "),
        name,
        phone,
        payment,
        promo: promoEnabled ? promoCode.trim() : "",
        website,
      });
      if (res.ok) {
        try {
          if (remember) {
            const s: Saved = { name, phone, address, city, area, species, breedAge, petSize };
            localStorage.setItem(STORE_KEY, JSON.stringify(s));
          } else {
            localStorage.removeItem(STORE_KEY);
          }
        } catch {}
        setResult(res);
        setErrors({});
        document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
      } else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error);
      }
    });
  }

  const svcLabel = (label: string) => {
    const id = CATALOG.find((s) => s.label === label)?.id;
    return (id && T.catalog.services[id]?.label) || label;
  };

  if (result) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8" role="status">
        <div className="flex items-center gap-3 text-primary">
          <CheckCircle2 className="size-9" />
          <div>
            <h3 className="text-2xl font-bold text-foreground">{t.received}</h3>
            <p className="text-sm text-muted-foreground">{t.received2}</p>
          </div>
        </div>
        <div className="mt-5 rounded-xl bg-muted p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{t.ref}</p>
          <p dir="ltr" className="font-mono text-3xl font-bold tracking-wider">{result.referenceCode}</p>
        </div>
        <ul className="mt-5 divide-y divide-border text-sm">
          {result.items.map((i) => (
            <li key={i.label} className="flex justify-between py-2">
              <span>{svcLabel(i.label)}</span>
              <span className="font-medium">{money(i.price)}</span>
            </li>
          ))}
          {result.visitFee > 0 && (
            <li className="flex justify-between py-2">
              <span>{t.visitFee}</span>
              <span className="font-medium">{money(result.visitFee)}</span>
            </li>
          )}
          {result.discount > 0 && (
            <li className="flex justify-between py-2 text-primary">
              <span>{t.discount} ({result.promoCode})</span>
              <span className="font-medium">−{money(result.discount)}</span>
            </li>
          )}
          {result.foodSummary && (
            <li className="flex justify-between gap-4 py-2">
              <span>{t.foodLine}</span>
              <span className="text-end text-muted-foreground">{result.foodSummary} {t.pricedOnConfirm}</span>
            </li>
          )}
          <li className="flex justify-between py-3 text-base font-bold">
            <span>{t.total}</span>
            <span>{money(result.total)}</span>
          </li>
        </ul>
        <Button asChild variant="whatsapp" size="lg" className="mt-3 w-full">
          <a href={whatsappLink(whatsappNumber, result.whatsappText)} target="_blank" rel="noreferrer">
            <MessageCircle className="size-5" /> {t.confirmWa}
          </a>
        </Button>
        <Button asChild variant="outline" className="mt-2 w-full">
          <Link href={`/status?ref=${result.referenceCode}`}>{t.track}</Link>
        </Button>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => window.location.reload()}>
          {t.another}
        </Button>
      </div>
    );
  }

  const grooming = CATALOG.filter((s) => s.group === "grooming");

  const serviceCard = (s: (typeof CATALOG)[number]) => {
    const on = serviceIds.includes(s.id);
    const txt = T.catalog.services[s.id] ?? { label: s.label, desc: s.desc };
    return (
      <button
        key={s.id}
        type="button"
        aria-pressed={on}
        onClick={() => toggle(serviceIds, setServiceIds, s.id)}
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-start transition-colors",
          on ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:bg-muted",
        )}
      >
        <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border", on ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
          {on && <Check className="size-3.5" />}
        </span>
        <span className="flex-1">
          <span className="block font-semibold leading-tight">{txt.label}</span>
          <span className="block text-sm text-muted-foreground">{txt.desc}</span>
        </span>
        <span className="whitespace-nowrap text-sm font-bold text-primary">{money(servicePrice(s, petSize))}</span>
      </button>
    );
  };

  return (
    <form onSubmit={submit} className="grid gap-4 pb-28 lg:grid-cols-2 lg:pb-0" noValidate>
      <Section className="lg:col-span-2" n={1} icon={<Scissors className="size-5 text-primary" />} title={t.groomTitle}>
        <p className="mb-2 text-sm font-medium">{t.petSize}</p>
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PET_SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={petSize === s.id}
              onClick={() => setPetSize(s.id)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border p-2 text-start transition-colors",
                petSize === s.id ? "border-primary bg-primary/5 ring-2 ring-primary" : "border-border bg-card hover:bg-muted",
              )}
            >
              <img src={PET_SIZE_IMG[s.id]} alt="" width={56} height={56} loading="lazy" className="size-14 shrink-0 rounded-lg object-cover" />
              <span className="text-sm font-semibold leading-tight">{T.catalog.sizes[s.id]}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">{grooming.map((s) => serviceCard(s))}</div>
      </Section>

      <Section className="lg:col-span-2" n={2} icon={<ShoppingBag className="size-5 text-primary" />} title={t.foodTitle}>
        <p className="mb-3 text-sm text-muted-foreground">{t.foodHint}</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {FOOD_OPTIONS.map((f) => (
            <Chip key={f} active={foodItems.includes(f)} onClick={() => toggle(foodItems, setFoodItems, f)}>
              {T.catalog.food[f]}
            </Chip>
          ))}
        </div>
        <Textarea value={foodNotes} onChange={(e) => setFoodNotes(e.target.value)} maxLength={500} placeholder={t.foodPh} aria-label={t.foodTitle} />
      </Section>

      <Section n={3} icon={<MapPin className="size-5 text-primary" />} title={t.areaTitle}>
        {areas.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium">{t.popular}</p>
            <div className="flex flex-wrap gap-2">
              {areas.map((a) => (
                <Chip
                  key={`${a.city}-${a.area}`}
                  active={city.toLowerCase() === a.city.toLowerCase() && area.toLowerCase() === a.area.toLowerCase()}
                  onClick={() => {
                    setCity(a.city);
                    setArea(a.area);
                  }}
                >
                  {a.area}, {a.city}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.city} error={errors.city}>
            <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t.cityPh} autoComplete="address-level2" />
          </Field>
          <Field label={t.area} error={errors.area}>
            <Input value={area} onChange={(e) => setArea(e.target.value)} placeholder={t.areaPh} />
          </Field>
          <Field label={t.address} error={errors.address} className="sm:col-span-2">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t.addressPh} autoComplete="street-address" />
          </Field>
          <Field label={t.date} error={errors.date}>
            <Input type="date" value={date} min={minDate} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-medium">{t.window}</span>
            <div className="grid grid-cols-3 gap-2">
              {TIME_WINDOWS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={timeWindow === w.id}
                  onClick={() => setTimeWindow(w.id)}
                  className={cn(
                    "cursor-pointer rounded-xl border px-1 py-2 text-center text-sm transition-colors",
                    timeWindow === w.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted",
                  )}
                >
                  <span className="block font-semibold">{T.catalog.windows[w.id].label}</span>
                  <span className="block text-xs opacity-80">{T.catalog.windows[w.id].range}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section n={4} icon={<Dog className="size-5 text-primary" />} title={t.petTitle}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.species}>
            <Select value={species} onChange={(e) => setSpecies(e.target.value as typeof species)}>
              {SPECIES.map((s) => (
                <option key={s} value={s}>{T.catalog.species[s]}</option>
              ))}
            </Select>
          </Field>
          <Field label={t.breed}>
            <Input value={breedAge} onChange={(e) => setBreedAge(e.target.value)} maxLength={100} placeholder={t.breedPh} />
          </Field>
          <Field label={t.notes} className="sm:col-span-2">
            <Textarea value={petNotes} onChange={(e) => setPetNotes(e.target.value)} placeholder={t.notesPh} maxLength={380} />
          </Field>
          <Field label={t.name} error={errors.name}>
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label={t.phone} error={errors.phone}>
            <Input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" />
          </Field>
        </div>
        <div className="mt-4">
          <span className="mb-1.5 block text-sm font-medium">{t.payment}</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {PAYMENT_METHODS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={payment === p.id}
                onClick={() => setPayment(p.id)}
                className={cn(
                  "cursor-pointer rounded-xl border px-4 py-3 text-start text-sm font-semibold transition-colors",
                  payment === p.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:bg-muted",
                )}
              >
                {T.catalog.payments[p.id]}
              </button>
            ))}
          </div>
        </div>

        {promoEnabled && (
          <div className="mt-4">
            <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
              <Tag className="size-4 text-primary" /> {t.promo}
            </span>
            <div className="flex gap-2">
              <Input
                dir="ltr"
                value={promoCode}
                maxLength={24}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoPct(0);
                  setPromoMsg(null);
                }}
                placeholder={t.promoPh}
                aria-label={t.promo}
              />
              <Button type="button" variant="outline" onClick={applyPromo} disabled={promoPending || !promoCode.trim()}>
                {t.apply}
              </Button>
            </div>
            {promoMsg && (
              <p role="status" className={cn("mt-1.5 text-sm font-medium", promoMsg.ok ? "text-primary" : "text-danger")}>
                {promoMsg.text}
              </p>
            )}
            {errors.promo && <p role="alert" className="mt-1.5 text-sm font-medium text-danger">{errors.promo}</p>}
          </div>
        )}

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-[var(--primary)]" />
          {t.remember}
        </label>
        {hasSaved && (
          <button type="button" onClick={clearSaved} className="mt-1 cursor-pointer text-xs text-muted-foreground underline hover:text-primary">
            {t.forget}
          </button>
        )}

        {/* honeypot: hidden from people, tempting to bots */}
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />
      </Section>

      {formError && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm font-medium text-danger lg:col-span-2">
          {formError}
        </p>
      )}

      {/* Sticky total bar on mobile, inline on desktop */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 p-3 backdrop-blur lg:static lg:col-span-2 lg:rounded-2xl lg:border lg:p-5">
        <div className="flex items-center gap-3 px-1 sm:px-5 lg:px-0">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">
              {t.total}
              {fee > 0 ? ` (${fmt(t.inclFee, { fee: money(fee) })})` : ""}
              {foodItems.length > 0 || foodNotes ? ` ${t.plusFood}` : ""}
              {discount > 0 ? ` · ${t.discount} −${money(discount)}` : ""}
            </p>
            <p className="text-xl font-bold">{money(total)}</p>
          </div>
          <Button type="submit" size="lg" variant="accent" disabled={pending}>
            {pending ? t.sending : t.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
