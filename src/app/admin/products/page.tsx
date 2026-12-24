import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { inr } from "@/lib/format";
import { adminProducts } from "@/services/admin";
import { AdminHead, None, Panel, Scroll } from "@/components/admin/ui";
import { Badge } from "@/components/ui/bits";
export const metadata = { title: "Products" };
const LABEL: Record<string, string> = { active: "On sale", draft: "Draft", archived: "Archived" };
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("catalogue"); const { q } = await searchParams; const list = await adminProducts(q);
  return <><AdminHead title="Products"><Link href="/admin/products/new" className="btn btn-grape btn-sm">Add product</Link></AdminHead><Panel>
    <form role="search" className="mb-4 flex max-w-md gap-2"><input name="q" type="search" defaultValue={q} className="input" aria-label="Search products" placeholder="Product name" /><button className="btn btn-sm btn-line text-grape">Search</button></form>
    {list.length ? <Scroll label="Products"><table className="table"><thead><tr><th>Product</th><th>Status</th><th>Price</th><th className="!text-right">Stock</th></tr></thead><tbody>{list.map((p) => <tr key={p.id}><td><Link href={`/admin/products/${p.id}`} className="flex min-w-56 items-center gap-4 font-semibold hover:underline"><span className="relative h-14 w-14 flex-none rounded-xl bg-lilac">{p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-contain p-1" />}</span><span>{p.name}<span className="block text-sm font-normal text-soft">{p.flavour}</span></span></Link></td><td><span className="flex flex-wrap gap-1.5"><Badge tone={p.status === "active" ? "good" : "lilac"}>{LABEL[p.status]}</Badge>{p.is_placeholder && <Badge tone="mango">Placeholder price</Badge>}</span></td><td className="whitespace-nowrap tabular-nums">{p.price_from === p.price_to ? inr(p.price_from) : `${inr(p.price_from)} to ${inr(p.price_to)}`}</td><td className="text-right tabular-nums">{p.stock}</td></tr>)}</tbody></table></Scroll> : <None>No products match.</None>}</Panel></>;
}
