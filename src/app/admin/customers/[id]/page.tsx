import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
import { day, inr } from "@/lib/format";
import { listUserOrders } from "@/services/orders";
import { AdminHead, None, Panel, PaymentBadge, Scroll, StatusBadge } from "@/components/admin/ui";
export const metadata = { title: "Customer" };
export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("customers"); const { id } = await params;
  const c = await one<{ id: string; full_name: string; email: string; phone: string | null; created_at: Date }>("select * from profiles where id::text = $1", [id]); if (!c) notFound(); const orders = await listUserOrders(c.id, 100);
  return <><AdminHead title={c.full_name || c.email} /><div className="grid items-start gap-6 xl:grid-cols-[1fr_2fr]"><Panel title="Profile"><p className="break-words">{c.email}<br />{c.phone ?? "No phone number"}<br />Joined {day(c.created_at)}</p></Panel><Panel title="Orders">{orders.length ? <Scroll label="Orders"><table className="table"><thead><tr><th>Order</th><th>Status</th><th>Payment</th><th className="!text-right">Total</th></tr></thead><tbody>{orders.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="link">{o.number}</Link><br /><span className="text-sm text-soft">{day(o.created_at)}</span></td><td><StatusBadge status={o.status} fulfilment={o.fulfilment} /></td><td><PaymentBadge status={o.payment_status} fulfilment={o.fulfilment} /></td><td className="text-right tabular-nums">{inr(o.total)}</td></tr>)}</tbody></table></Scroll> : <None>No orders yet.</None>}</Panel></div></>;
}
