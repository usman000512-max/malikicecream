/** Pure cart arithmetic. Shared by the cart, checkout and tests. All money is in paise. */
export type PricedLine = { unitPrice: number; quantity: number; combo: boolean };
export type Coupon = {
  id: string; code: string; title: string; kind: "percent" | "fixed" | "bundle"; value: number;
  buy_qty: number; free_qty: number; max_discount: number | null; min_subtotal: number; auto_apply: boolean;
};
export type Zone = { fee: number; free_over: number | null; min_order: number };

export const subtotalOf = (lines: PricedLine[]) => lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

export function discountFor(coupon: Coupon, lines: PricedLine[]): number {
  const subtotal = subtotalOf(lines);
  if (subtotal < coupon.min_subtotal) return 0;
  let off = 0;
  if (coupon.kind === "percent") off = Math.floor((subtotal * coupon.value) / 100);
  if (coupon.kind === "fixed") off = coupon.value;
  if (coupon.kind === "bundle") {
    const units = lines.filter((l) => l.combo).flatMap((l) => Array<number>(l.quantity).fill(l.unitPrice)).sort((a, b) => b - a);
    const group = coupon.buy_qty + coupon.free_qty;
    // Groups are made from the highest price down, so customers get the best available deal.
    for (let i = 0; i + group <= units.length; i += group)
      off += units.slice(i + coupon.buy_qty, i + group).reduce((a, b) => a + b, 0);
  }
  if (coupon.max_discount) off = Math.min(off, coupon.max_discount);
  return Math.min(off, subtotal);
}

export const deliveryFee = (zone: Zone, afterDiscount: number) =>
  zone.free_over !== null && afterDiscount >= zone.free_over ? 0 : zone.fee;

/** GST already inside a tax-inclusive amount. */
export const taxInside = (amount: number, ratePercent: number) =>
  ratePercent > 0 ? Math.round(amount - amount / (1 + ratePercent / 100)) : 0;

/** Order lifecycle: which status may follow which. */
export const NEXT_STATUS: Record<string, string[]> = {
  pending_payment: ["cancelled"],
  placed: ["preparing", "cancelled"],
  preparing: ["ready", "dispatched", "cancelled"],
  ready: ["delivered", "cancelled"],
  dispatched: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
export const nextStatuses = (status: string, fulfilment: string) =>
  (NEXT_STATUS[status] ?? []).filter((s) => (fulfilment === "pickup" ? s !== "dispatched" : s !== "ready"));
