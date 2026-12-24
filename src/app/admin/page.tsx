import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { env, razorpayReady, usesSupabase } from "@/lib/env";
import { dayTime, inr, plural } from "@/lib/format";
import { overview } from "@/services/admin";
import { getSettings } from "@/services/settings";
import { AdminHead, None, Panel, PaymentBadge, Scroll, StatusBadge } from "@/components/admin/ui";
import { RankBars } from "@/components/admin/bar-chart";
export const metadata = { title: "Overview" };
export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireAdmin("dashboard"); const { denied } = await searchParams;
  const [{ totals, recent, low, best, tasks }, settings] = await Promise.all([overview(), getSettings()]);
  const money = can(user.role, "analytics"), orders = can(user.role, "orders");
  const tiles: [string, string, string?][] = [["Orders", String(totals.orders), `${totals.today} today`], ...(money ? [["Sales", inr(totals.placed), "Every order not cancelled"], ["Revenue received", inr(totals.revenue), "Paid online or in cash"]] as [string, string, string][] : []), ["Customers", String(totals.customers), "With an account"]];
  const launch: [boolean, string, string][] = [
    [tasks.placeholders === 0, tasks.placeholders ? `${plural(tasks.placeholders, "product")} with a placeholder price` : "Prices are set", "/admin/products"],
    [tasks.no_allergens === 0, tasks.no_allergens ? `${plural(tasks.no_allergens, "product")} without allergen details` : "Allergen details are in", "/admin/products"],
    [tasks.stores === 0, tasks.stores ? "Replace the placeholder store" : "Stores are set", "/admin/settings"],
    [Boolean(settings.brand.email && settings.brand.phone), "Add your contact email and phone", "/admin/settings"],
    [!settings.about.is_sample, "Replace the sample About text", "/admin/content"], [tasks.samples === 0, "Review the sample blog posts", "/admin/content"],
    [Object.keys(settings.pages).length >= 4, "Review and save the four policy pages", "/admin/content"],
    [razorpayReady, "Add Razorpay keys", "/admin/settings"], [Boolean(env.resendKey && env.emailFrom), "Set up order emails", "/admin/settings"], [usesSupabase, "Connect Supabase", "/admin/settings"], [!settings.brand.preview_mode, "Switch off the preview notice", "/admin/settings"]];
  const left = launch.filter(([ok]) => !ok).length;
  const todo = [orders && totals.waiting && ["/admin/orders?status=placed", `${plural(totals.waiting, "order")} to prepare`], orders && tasks.refunds && ["/admin/orders?payment=refund_due", `${plural(tasks.refunds, "refund")} due`], can(user.role, "reviews") && tasks.reviews && ["/admin/reviews", `${plural(tasks.reviews, "review")} to check`], can(user.role, "content") && tasks.messages && ["/admin/content?tab=messages", `${plural(tasks.messages, "message")} to answer`]].filter(Boolean) as [string, string][];
  return (<>
    <AdminHead title="Overview" />
    {denied && <p role="alert" className="mb-5 rounded-2xl bg-[#ffe1e1] px-5 py-3 font-semibold text-bad">Your role does not include that page.</p>}
    {todo.length > 0 && <ul className="mb-6 flex flex-wrap gap-2">{todo.map(([h, t]) => <li key={h}><Link href={h} className="inline-flex min-h-11 items-center rounded-full bg-mango px-5 font-semibold hover:underline">{t}</Link></li>)}</ul>}
    <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">{tiles.map(([k, v, n]) => <div key={k} className="rounded-3xl bg-white p-5 sm:p-6"><dt className="font-semibold text-soft">{k}</dt><dd className="mt-1 text-3xl font-bold sm:text-4xl">{v}</dd><dd className="mt-1 text-sm text-soft">{n}</dd></div>)}</dl>
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
      {orders && <Panel title="Recent orders" action={<Link href="/admin/orders" className="link">All orders</Link>}>{recent.length ? <Scroll label="Recent orders"><table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Payment</th><th className="!text-right">Total</th></tr></thead><tbody>{recent.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="link">{o.number}</Link><br /><span className="whitespace-nowrap text-sm text-soft">{dayTime(o.created_at)}</span></td><td>{o.name}</td><td><StatusBadge status={o.status} fulfilment={o.fulfilment} /></td><td><PaymentBadge status={o.payment_status} fulfilment={o.fulfilment} /></td><td className="text-right font-semibold tabular-nums">{inr(o.total)}</td></tr>)}</tbody></table></Scroll> : <None>No orders yet. Place a test order from the shop to see one here.</None>}</Panel>}
      <Panel title="Low stock" action={can(user.role, "catalogue") && <Link href="/admin/inventory" className="link">Inventory</Link>}>{low.length ? <ul className="divide-y divide-[#ece6f5]">{low.slice(0, 8).map((l) => <li key={l.product_id + l.variant} className="flex justify-between gap-3 py-2.5"><span>{l.name} <span className="text-soft">{l.variant}</span></span><strong className={l.quantity ? "text-[#7a5200]" : "text-bad"}>{l.quantity ? `${l.quantity} left` : "Sold out"}</strong></li>)}</ul> : <None>Everything is above its warning level.</None>}</Panel>
      <Panel title="Best sellers, last 30 days">{best.length ? <RankBars rows={best.map((b) => ({ name: b.name, value: b.units, display: plural(b.units, "unit") }))} /> : <None>This fills up as orders come in.</None>}</Panel>
      {can(user.role, "settings") && <Panel title={left ? `Before you open: ${left} left` : "Ready to open"}><ul className="grid gap-1">{launch.map(([ok, t, h]) => <li key={t}><Link href={h} className={`flex min-h-10 items-center gap-2.5 hover:underline ${ok ? "text-soft" : "font-semibold"}`}>{ok ? <CircleCheck size={19} aria-hidden className="flex-none text-good" /> : <CircleAlert size={19} aria-hidden className="flex-none text-[#a86f00]" />}{t}<span className="sr-only">{ok ? " (done)" : " (to do)"}</span></Link></li>)}</ul></Panel>}
    </div></>);
}
