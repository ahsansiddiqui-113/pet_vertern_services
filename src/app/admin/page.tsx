import Link from "next/link";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { CalendarDays, Download, MessageCircle, PawPrint } from "lucide-react";
import { getDb } from "@/db";
import { BOOKING_STATUSES, bookings, serviceAreas, type BookingStatus } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { bookingWhere, todayLocal } from "@/lib/admin-query";
import { money, TIME_WINDOWS, whatsappLink } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { TestNotify } from "@/components/test-notify";
import { addArea, logout, removeArea, setStatus, toggleArea, togglePaid } from "./actions";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<BookingStatus, string> = {
  new: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-stone-200 text-stone-600",
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; when?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { q = "", status = "", when = "" } = await searchParams;
  const db = await getDb();
  const today = todayLocal();

  const [rows, areas, all] = await Promise.all([
    db.select().from(bookings).where(bookingWhere({ q, status, when })).orderBy(desc(bookings.createdAt)).limit(200),
    db.select().from(serviceAreas).orderBy(serviceAreas.city, serviceAreas.area),
    db.select({ status: bookings.status, date: bookings.preferredDate, total: bookings.estimatedTotal, paid: bookings.isPaid }).from(bookings),
  ]);
  const counts = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, all.filter((b) => b.status === s).length]));
  const todayCount = all.filter((b) => b.date === today && b.status !== "cancelled").length;
  const collected = all.filter((b) => b.paid && b.status !== "cancelled").reduce((a, b) => a + b.total, 0);
  const outstanding = all.filter((b) => !b.paid && b.status === "completed").reduce((a, b) => a + b.total, 0);

  const href = (over: { status?: string; when?: string }) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    const st = "status" in over ? over.status : status;
    const wh = "when" in over ? over.when : when;
    if (st) sp.set("status", st);
    if (wh) sp.set("when", wh);
    return `/admin${sp.size ? `?${sp}` : ""}`;
  };
  const exportQs = new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(when ? { when } : {}) }).toString();

  const pill = (active: boolean) =>
    cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted");

  return (
    <div className="px-4 py-6 sm:px-8 lg:px-12">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <PawPrint className="size-6 text-primary" /> Bookings
        </h1>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={`/admin/export${exportQs ? `?${exportQs}` : ""}`}><Download className="size-4" /> Export CSV</a>
          </Button>
          <form action={logout}>
            <Button variant="outline" size="sm">Sign out</Button>
          </form>
        </div>
      </header>

      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "New requests", v: String(counts.new) },
          { l: "Today's visits", v: String(todayCount) },
          { l: "Collected", v: money(collected) },
          { l: "Completed, unpaid", v: money(outstanding) },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <dt className="text-xs text-muted-foreground">{s.l}</dt>
            <dd className="text-xl font-extrabold">{s.v}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-5"><TestNotify /></div>

      <form className="mb-3 flex gap-2" role="search">
        <Input name="q" defaultValue={q} placeholder="Filter by city or area…" aria-label="Filter by city or area" />
        {status && <input type="hidden" name="status" value={status} />}
        {when && <input type="hidden" name="when" value={when} />}
        <Button variant="outline">Filter</Button>
      </form>
      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Status filter">
        <Link href={href({ status: "", when: "" })} className={pill(!status && !when)}>All</Link>
        <Link href={href({ when: when === "today" ? "" : "today" })} className={pill(when === "today")}>
          <CalendarDays className="me-1 inline size-4" />Today <span className="ms-1 opacity-70">{todayCount}</span>
        </Link>
        {BOOKING_STATUSES.map((s) => (
          <Link key={s} href={href({ status: status === s ? "" : s })} className={pill(status === s)}>
            {s[0].toUpperCase() + s.slice(1)}
            <span className="ms-1.5 opacity-70">{counts[s]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No bookings match.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((b) => {
            const win = TIME_WINDOWS.find((w) => w.id === b.timeWindow);
            return (
              <li key={b.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono font-bold">{b.referenceCode}</span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase", STATUS_STYLE[b.status])}>{b.status}</span>
                  {b.isPaid && <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold uppercase text-white">Paid</span>}
                  {b.preferredDate === today && b.status !== "cancelled" && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold uppercase text-white">Today</span>}
                  <span className="ms-auto text-sm font-bold">{money(b.estimatedTotal)}</span>
                </div>
                <div className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <p><b>{b.customerName}</b> · {b.phone}</p>
                  <p>{b.preferredDate} · {win ? `${win.label} ${win.range}` : b.timeWindow} · {b.paymentMethod === "cod" ? "COD" : "Online"}</p>
                  <p className="text-muted-foreground">{b.area}, {b.city} — {b.address}</p>
                  <p className="text-muted-foreground">{b.petSpecies} ({b.petSize.replace("_", " ")}){b.petNotes ? ` — ${b.petNotes}` : ""}</p>
                </div>
                <p className="mt-2 text-sm">{b.selectedServices.map((s) => s.label).join(" · ") || <i className="text-muted-foreground">No services</i>}</p>
                {b.foodOrderNotes && <p className="text-sm text-muted-foreground">Food: {b.foodOrderNotes}</p>}
                {b.promoCode && <p className="text-sm text-muted-foreground">Promo {b.promoCode}: −{money(b.discountAmount)}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button asChild variant="whatsapp" size="sm">
                    <a href={whatsappLink(b.phone, `Hi ${b.customerName}, this is PawCare about your booking ${b.referenceCode}.`)} target="_blank" rel="noreferrer">
                      <MessageCircle className="size-4" /> WhatsApp
                    </a>
                  </Button>
                  {b.status === "completed" && (
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={whatsappLink(b.phone, `Hi ${b.customerName}, thank you for choosing PawCare! It's been a few weeks — is it time for ${b.petSpecies.toLowerCase() === "dog" || b.petSpecies.toLowerCase() === "cat" ? `your ${b.petSpecies.toLowerCase()}` : "your pet"}'s next groom? Book in under a minute: ${SITE_URL}/#book`)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Rebook reminder
                      </a>
                    </Button>
                  )}
                  <form action={togglePaid.bind(null, b.id, !b.isPaid)}>
                    <Button variant="outline" size="sm">{b.isPaid ? "Mark unpaid" : "Mark paid"}</Button>
                  </form>
                  {BOOKING_STATUSES.filter((s) => s !== b.status).map((s) => (
                    <form key={s} action={setStatus.bind(null, b.id, s)}>
                      <Button variant="outline" size="sm">Mark {s}</Button>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-10">
        <h2 className="mb-1 text-xl font-bold">Service areas</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Featured areas appear as quick-select chips, in the footer and as city pages (/grooming/city). Visit fee is added to bookings in that exact city + area.
        </p>
        <ul className="mb-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {areas.map((a) => (
            <li key={a.id} className="flex items-center gap-2 px-4 py-2.5 text-sm">
              <span className="flex-1">
                <b>{a.area}</b>, {a.city} · fee {money(a.visitFee)} {!a.isFeatured && <i className="text-muted-foreground">(hidden)</i>}
              </span>
              <form action={toggleArea.bind(null, a.id, !a.isFeatured)}>
                <Button variant="ghost" size="sm">{a.isFeatured ? "Hide" : "Show"}</Button>
              </form>
              <form action={removeArea.bind(null, a.id)}>
                <Button variant="ghost" size="sm" className="text-danger">Delete</Button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addArea} className="grid gap-2 sm:grid-cols-[1fr_1fr_8rem_auto]">
          <Input name="city" placeholder="City" required aria-label="City" />
          <Input name="area" placeholder="Area" required aria-label="Area" />
          <Input name="visitFee" type="number" min={0} placeholder="Fee (Rs)" aria-label="Visit fee" />
          <Button>Add area</Button>
        </form>
      </section>
    </div>
  );
}
