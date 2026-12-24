import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { inr, plural } from "@/lib/format";
import { report } from "@/services/admin";
import { BarChart, RankBars, type Bar } from "@/components/admin/bar-chart";
import { AdminHead, None, Panel } from "@/components/admin/ui";
export const metadata = { title: "Analytics" };
export default async function Analytics({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin("analytics"); const sp = await searchParams; const days = [7, 30, 90].includes(Number(sp.days)) ? Number(sp.days) : 30; const r = await report(days);
  const name = (d: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d)); const step = days === 7 ? 1 : days === 30 ? 7 : 21;
  const series = (k: "revenue" | "orders", f: (n: number) => string): Bar[] => r.daily.map((d, i) => ({ label: name(d.day), value: d[k], display: f(d[k]), tick: (r.daily.length - 1 - i) % step === 0 && (i > 1 || days === 7) ? name(d.day) : undefined }));
  const top = (k: "revenue" | "orders") => Math.max(...r.daily.map((d) => d[k]));
  const tiles = [["Revenue received", inr(r.totals.revenue)], ["Orders", String(r.totals.orders)], ["Average order", inr(Math.round(r.totals.average / 100) * 100)], ["Given in discounts", inr(r.totals.discount)], ["Cancelled orders", String(r.totals.cancelled)]];
  return <><AdminHead title="Analytics"><nav aria-label="Period" className="flex gap-1 rounded-full bg-white p-1">{[7, 30, 90].map((d) => <Link key={d} href={`/admin/analytics?days=${d}`} aria-current={d === days ? "page" : undefined} className={`rounded-full px-4 py-2 font-semibold ${d === days ? "bg-grape text-white" : ""}`}>{d} days</Link>)}</nav></AdminHead>
    <dl className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">{tiles.map(([k, v]) => <div key={k} className="rounded-3xl bg-white p-5"><dt className="text-sm font-semibold text-soft">{k}</dt><dd className="mt-1 text-2xl font-bold">{v}</dd></div>)}</dl>
    <div className="grid items-start gap-6 xl:grid-cols-2"><Panel title="Revenue by day"><BarChart title="Revenue by day" top={inr(top("revenue"))} data={series("revenue", inr)} /></Panel><Panel title="Orders by day"><BarChart title="Orders by day" top={plural(top("orders"), "order")} data={series("orders", (n) => plural(n, "order"))} /></Panel>
      <Panel title="Products by units sold">{r.products.length ? <RankBars rows={r.products.map((p) => ({ name: p.name, value: p.units, display: plural(p.units, "unit"), note: inr(p.sales) }))} /> : <None>Nothing sold in this period.</None>}</Panel>
      <Panel title="Customers"><dl className="grid grid-cols-3 gap-4">{[["New accounts", r.customers.joined], ["People who ordered", r.customers.ordering], ["Ordered before", r.customers.returning]].map(([k, v]) => <div key={k}><dd className="text-3xl font-bold">{v}</dd><dt className="text-soft">{k}</dt></div>)}</dl><p className="mt-5 text-sm text-soft">People are matched by phone number, so guests count too. Revenue counts money received: verified online payments, and cash once an order is delivered.</p></Panel></div></>;
}
