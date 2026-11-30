import "server-only";

/**
 * Promo codes come from the PROMO_CODES env var, e.g.
 *   PROMO_CODES="WELCOME10:10,PAWS15:15"   (CODE:percent-off-services)
 * Leave it empty to turn promo codes off entirely.
 */
function parse(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of (process.env.PROMO_CODES ?? "").split(",")) {
    const [code, pct] = part.split(":").map((s) => s.trim());
    const n = Number(pct);
    if (code && Number.isFinite(n) && n >= 1 && n <= 90) out[code.toUpperCase()] = Math.round(n);
  }
  return out;
}

export const promosEnabled = () => Object.keys(parse()).length > 0;

/** Percent off for a code, or 0 if invalid. */
export function promoPercent(code: string): number {
  return parse()[code.trim().toUpperCase()] ?? 0;
}
