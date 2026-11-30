"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { lookupBooking, type StatusResult } from "@/app/status/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { CATALOG, money } from "@/lib/catalog";
import { DICTS, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function StatusForm({ lang, initialRef }: { lang: Lang; initialRef: string }) {
  const T = DICTS[lang];
  const t = T.status;
  const [ref, setRef] = useState(initialRef);
  const [phone, setPhone] = useState("");
  const [res, setRes] = useState<StatusResult | null>(null);
  const [pending, start] = useTransition();

  const steps = ["new", "confirmed", "completed"] as const;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-extrabold">{t.title}</h1>
      <p className="mt-1 text-muted-foreground">{t.sub}</p>

      <form
        className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => setRes(await lookupBooking(ref, phone)));
        }}
      >
        <Field label={t.ref}>
          <Input dir="ltr" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="PC-XXXXXX" maxLength={16} autoComplete="off" />
        </Field>
        <Field label={t.phone}>
          <Input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="0300 1234567" autoComplete="tel" />
        </Field>
        <Button type="submit" className="w-full" disabled={pending || !ref.trim() || !phone.trim()}>
          {pending ? t.checking : t.check}
        </Button>
      </form>

      {res && !res.ok && (
        <p role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm font-medium text-danger">
          {res.error === "too_many" ? t.tooMany : t.notFound}
        </p>
      )}

      {res?.ok && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-sm" role="status">
          <p dir="ltr" className="font-mono text-2xl font-bold tracking-wider">{res.referenceCode}</p>

          {res.status === "cancelled" ? (
            <p className="mt-3 flex items-center gap-2 font-bold text-danger">
              <XCircle className="size-5" /> {t.steps.cancelled}
            </p>
          ) : (
            <ol className="mt-4 flex items-center gap-2">
              {steps.map((s, i) => {
                const reached = steps.indexOf(res.status as (typeof steps)[number]) >= i;
                return (
                  <li key={s} className="flex flex-1 flex-col items-center gap-1 text-center">
                    {reached ? <CheckCircle2 className="size-7 text-primary" /> : <CircleDashed className="size-7 text-border" />}
                    <span className={cn("text-xs font-semibold", reached ? "text-foreground" : "text-muted-foreground")}>{t.steps[s]}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-4 text-sm text-muted-foreground">{t.hints[res.status] ?? ""}</p>

          <dl className="mt-4 divide-y divide-border text-sm">
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{t.when}</dt>
              <dd className="text-end font-medium">{res.date} · {T.catalog.windows[res.timeWindow]?.label ?? res.timeWindow}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{t.where}</dt>
              <dd className="text-end font-medium">{res.area}, {res.city}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{t.services}</dt>
              <dd className="text-end font-medium">
                {res.services.map((l) => T.catalog.services[CATALOG.find((c) => c.label === l)?.id ?? ""]?.label ?? l).join(lang === "ur" ? "، " : ", ") || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{t.total}</dt>
              <dd className="text-end font-bold">{money(res.total)} · <span className={res.isPaid ? "text-primary" : "text-muted-foreground"}>{res.isPaid ? t.paid : t.unpaid}</span></dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">{t.help}</p>
        </div>
      )}
    </div>
  );
}
