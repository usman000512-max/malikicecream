import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { day, inr } from "@/lib/format";
import { adminCustomers } from "@/services/admin";
import { AdminHead, None, Panel, Scroll } from "@/components/admin/ui";
export const metadata = { title: "Customers" };
export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("customers"); const { q } = await searchParams; const list = await adminCustomers(q);
  return <><AdminHead title="Customers" /><Panel><form role="search" className="mb-4 flex max-w-md gap-2"><input name="q" type="search" defaultValue={q} className="input" aria-label="Search customers" placeholder="Name, email or phone" /><button className="btn btn-sm btn-line text-grape">Search</button></form>
    {list.length ? <Scroll label="Customers"><table className="table"><thead><tr><th>Name</th><th>Contact</th><th>Joined</th><th className="!text-right">Orders</th><th className="!text-right">Paid</th></tr></thead><tbody>{list.map((c) => <tr key={c.id}><td><Link href={`/admin/customers/${c.id}`} className="link">{c.full_name || "No name"}</Link></td><td>{c.email}<br /><span className="text-sm text-soft">{c.phone}</span></td><td className="whitespace-nowrap">{day(c.created_at)}</td><td className="text-right tabular-nums">{c.orders}</td><td className="text-right tabular-nums">{inr(c.spent)}</td></tr>)}</tbody></table></Scroll> : <None>No customers match. Guests appear under Orders.</None>}</Panel></>;
}
