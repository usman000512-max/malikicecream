import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { day, dayTime, inr, statusLabel } from "@/lib/format";
import { nextStatuses } from "@/lib/pricing";
import { getOrderById } from "@/services/orders";
import { CheckPayment, OrderControls } from "@/components/admin/forms";
import { AdminHead, Panel, PaymentBadge, StatusBadge } from "@/components/admin/ui";
import { OrderLines } from "@/components/checkout/order-parts";
export const metadata = { title: "Order" };
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("orders"); const o = await getOrderById((await params).id); if (!o) notFound();
  const payments = await query<{ id: string; provider_order_id: string; provider_payment_id: string | null; status: string; amount: number }>("select * from payments where order_id = $1", [o.id]);
  return <><AdminHead title={o.number}><span className="flex gap-2"><StatusBadge status={o.status} fulfilment={o.fulfilment} /><PaymentBadge status={o.payment_status} fulfilment={o.fulfilment} /></span></AdminHead>
    <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]"><div className="grid gap-6"><Panel title="Items"><OrderLines order={o} />{o.notes && <p className="mt-4 rounded-2xl bg-[#fff3d1] p-4"><strong>Customer note:</strong> {o.notes}</p>}</Panel>
      <Panel title="History"><ol className="grid gap-3">{o.events.map((e, i) => <li key={i} className="flex flex-wrap justify-between gap-x-4"><span><strong>{statusLabel(e.status, o.fulfilment)}</strong>{e.note && <span className="block text-soft">{e.note}</span>}</span><span className="text-sm text-soft">{dayTime(e.created_at)}</span></li>)}</ol></Panel></div>
      <div className="grid gap-6"><Panel title="Update"><OrderControls id={o.id} next={nextStatuses(o.status, o.fulfilment)} fulfilment={o.fulfilment} refundDue={o.payment_status === "refund_due"} /></Panel>
        <Panel title="Customer"><p><strong>{o.name}</strong><br /><a className="link" href={`tel:+91${o.phone}`}>{o.phone}</a><br /><a className="link break-all" href={`mailto:${o.email}`}>{o.email}</a></p>{o.user_id ? <Link href={`/admin/customers/${o.user_id}`} className="link mt-3 inline-block">Customer profile</Link> : <p className="mt-3 text-soft">Ordered as a guest</p>}</Panel>
        <Panel title={o.fulfilment === "pickup" ? "Pickup" : "Delivery"}><p>{o.fulfilment === "pickup" ? o.store_name : o.address && <>{o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}, {o.address.state} {o.address.pincode}</>}</p>{o.slot_date && <p className="mt-2 font-semibold">{day(o.slot_date)}, {o.slot_label}</p>}</Panel>
        <Panel title="Payment"><p>{o.payment_method === "cod" ? "Cash" : "Razorpay"}, {inr(o.total)}</p>{payments.map((p) => <dl key={p.id} className="mt-2 break-all text-sm text-soft"><dt className="inline font-semibold">Razorpay order </dt><dd className="inline">{p.provider_order_id}</dd><br /><dt className="inline font-semibold">Payment </dt><dd className="inline">{p.provider_payment_id ?? "none yet"} ({p.status})</dd></dl>)}{payments.length > 0 && <CheckPayment id={o.id} />}</Panel></div></div></>;
}
