import { CATALOG, money, PET_SIZE_IMG, PET_SIZES, servicePrice } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";

/** Services x pet sizes, straight from the catalog so it never drifts from the booking form. */
export function PriceTable({ t }: { t: Dict }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[34rem] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/60 text-start">
            <th className="px-4 py-3 text-start font-semibold">{t.prices.service}</th>
            {PET_SIZES.map((s) => (
              <th key={s.id} className="px-3 py-3 text-center font-semibold">
                <img src={PET_SIZE_IMG[s.id]} alt="" width={48} height={48} loading="lazy" className="mx-auto mb-1 size-12 rounded-full object-cover" />
                {t.catalog.sizes[s.id]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {CATALOG.map((svc) => (
            <tr key={svc.id}>
              <td className="px-4 py-3">
                <p className="font-semibold">{t.catalog.services[svc.id]?.label ?? svc.label}</p>
                <p className="text-xs text-muted-foreground">{t.catalog.services[svc.id]?.desc ?? svc.desc}</p>
              </td>
              {PET_SIZES.map((s) => (
                <td key={s.id} className="whitespace-nowrap px-3 py-3 text-center font-bold text-primary">
                  {money(servicePrice(svc, s.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
