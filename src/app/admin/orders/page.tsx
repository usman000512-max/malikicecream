import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { dayTime, inr, PAYMENT_LABEL, plural, STATUS_LABEL } from "@/lib/format";
import { expireUnpaidOrders } from "@/services/orders";
import { listOrders } from "@/services/admin";
import { AdminHead, None, Panel, PaymentBadge, Scroll, StatusBadge } from "@/components/admin/ui";
import { Pagination } from "@/components/ui/bits";
export const metadata = { title: "Orders" };
export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin("orders"); await expireUnpaidOrders();
  const sp = await searchParams; const f = { q: sp.q ?? "", status: sp.status ?? "", payment: sp.payment ?? "" }; const page = Math.max(1, Math.min(5000, Number(sp.page) || 1));
  const list = await listOrders({ search: f.q.trim(), status: f.status, payment: f.payment, limit: 20, offset: (page - 1) * 20 }); const total = list[0]?.total_rows ?? 0;
  return <><AdminHead title="Orders"><a className="btn btn-sm btn-line text-grape" href="/admin/export/orders">Download CSV</a></AdminHead><Panel>
    <form role="search" className="mb-5 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end"><label className="field"><span>Search</span><input name="q" type="search" defaultValue={f.q} className="input" placeholder="Order number, name, phone or email" /></label><label className="field"><span>Status</span><select name="status" defaultValue={f.status} className="input"><option value="">Any</option>{Object.entries(STATUS_LABEL).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label><label className="field"><span>Payment</span><select name="payment" defaultValue={f.payment} className="input"><option value="">Any</option>{Object.entries(PAYMENT_LABEL).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label><button className="btn btn-grape">Filter</button></form>
    {list.length ? <><p className="mb-2 text-soft">{plural(total, "order")}</p><Scroll label="Orders"><table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Status</th><th>Payment</th><th className="!text-right">Total</th></tr></thead><tbody>{list.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="link">{o.number}</Link><br /><span className="whitespace-nowrap text-sm text-soft">{dayTime(o.created_at)}</span></td><td>{o.name}<br /><span className="text-sm text-soft">{o.phone}</span></td><td>{o.fulfilment === "pickup" ? "Pickup" : "Delivery"}</td><td><StatusBadge status={o.status} fulfilment={o.fulfilment} /></td><td><PaymentBadge status={o.payment_status} fulfilment={o.fulfilment} /></td><td className="text-right font-semibold tabular-nums">{inr(o.total)}</td></tr>)}</tbody></table></Scroll></> : <None>No orders match.</None>}
    <Pagination page={page} pages={Math.ceil(total / 20)} href={(n) => `/admin/orders?${new URLSearchParams([...Object.entries(f).filter(([, v]) => v), ["page", String(n)]])}`} /></Panel></>;
}
