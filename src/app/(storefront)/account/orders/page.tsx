import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { day, inr, paymentLabel, statusLabel } from "@/lib/format";
import { seo } from "@/lib/seo";
import { listUserOrders } from "@/services/orders";
import { OrderActions } from "@/components/checkout/order-actions";
import { OrderLines, Timeline } from "@/components/checkout/order-parts";
import { Badge, Empty } from "@/components/ui/bits";
export const metadata = seo("My orders", "Your orders.", "/account/orders", undefined, true);
export default async function Orders() {
  const user = await requireUser("/account/orders");
  const orders = await listUserOrders(user.id);
  return (
    <><h1 className="h-xl mb-8">My orders</h1>
      {!orders.length && <Empty title="No orders yet" text="Your first one will show up here."><Link href="/shop" className="btn btn-pink">Browse ice creams</Link></Empty>}
      <div className="grid gap-5">{orders.map((o, i) => (
        <details key={o.id} id={o.number} open={i === 0} className="sheet group scroll-mt-32 p-6 md:p-8">
          <summary className="flex list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden"><span><strong className="font-display text-2xl">{o.number}</strong><span className="block text-soft">{day(o.created_at)}, {inr(o.total)}</span></span><span className="flex flex-wrap items-center gap-2"><Badge tone={o.status === "cancelled" ? "bad" : o.status === "delivered" ? "good" : "mango"}>{statusLabel(o.status, o.fulfilment)}</Badge><Badge tone={o.payment_status === "paid" ? "good" : "lilac"}>{paymentLabel(o.payment_status, o.fulfilment)}</Badge><ChevronDown aria-hidden className="transition-transform group-open:rotate-180" /></span></summary>
          <div className="mt-6 grid gap-8 border-t-2 border-line pt-6 md:grid-cols-[1.4fr_1fr]"><div><OrderLines order={o} /></div><div><h2 className="mb-4 text-xl">Progress</h2>{o.status === "pending_payment" ? <Link className="btn btn-mango btn-sm" href={`/order-success?order=${o.number}&key=${o.access_token}`}>Finish payment</Link> : <Timeline order={o} />}</div></div>
          <OrderActions id={o.id} canCancel={["pending_payment", "placed"].includes(o.status)} />
        </details>))}</div></>
  );
}
