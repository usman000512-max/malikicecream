import { Check } from "lucide-react";
import { dayTime, inr, statusLabel } from "@/lib/format";
import type { Order } from "@/services/orders";

export function OrderLines({ order: o }: { order: Order }) {
  return (
    <>
      <ul className="divide-y divide-line">{o.items.map((i, n) => <li key={n} className="flex justify-between gap-4 py-3"><span><strong>{i.quantity} × {i.name}</strong> <span className="text-soft">{i.variant_name}</span></span><span className="tabular-nums">{inr(i.unit_price * i.quantity)}</span></li>)}</ul>
      <dl className="mt-3 grid gap-1.5 border-t-2 border-dashed border-line pt-4 tabular-nums">
        <Row k="Subtotal" v={inr(o.subtotal)} />{o.discount > 0 && <Row k={`Discount${o.coupon_code ? ` (${o.coupon_code})` : ""}`} v={`−${inr(o.discount)}`} />}<Row k={o.fulfilment === "pickup" ? "Pickup" : "Delivery"} v={o.delivery_fee ? inr(o.delivery_fee) : "Free"} />
        <div className="flex justify-between font-display text-2xl font-extrabold"><dt>Total</dt><dd>{inr(o.total)}</dd></div>{o.tax_included > 0 && <p className="text-sm text-soft">Includes {inr(o.tax_included)} tax.</p>}
      </dl>
    </>
  );
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between"><dt>{k}</dt><dd>{v}</dd></div>;

/** Progress from placed to delivered, with the time each step happened. */
export function Timeline({ order: o }: { order: Pick<Order, "status" | "fulfilment" | "events"> }) {
  const steps = o.status === "cancelled" ? [...new Set(o.events.map((e) => e.status))] : ["placed", "preparing", o.fulfilment === "pickup" ? "ready" : "dispatched", "delivered"];
  const now = steps.indexOf(o.status);
  return (
    <ol className="grid gap-0">{steps.map((s, i) => {
      const e = o.events.findLast((x) => x.status === s); const done = i <= now;
      return <li key={s} aria-current={i === now ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
        {i < steps.length - 1 && <span aria-hidden className={`absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-1 rounded ${i < now ? "bg-pink" : "bg-line"}`} />}
        <span aria-hidden className={`grid h-9 w-9 flex-none place-items-center rounded-full ${done ? "bg-pink text-ink" : "bg-line"}`}>{done && <Check size={19} strokeWidth={3} />}</span>
        <div className="pt-1"><p className={`font-display text-xl leading-tight ${done ? "font-extrabold" : "font-semibold text-soft"}`}>{statusLabel(s, o.fulfilment)}</p>{done && e && <p className="text-sm text-soft">{dayTime(e.created_at)}</p>}</div></li>;
    })}</ol>
  );
}
