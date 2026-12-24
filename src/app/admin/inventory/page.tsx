import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminInventory } from "@/services/admin";
import { StockRow } from "@/components/admin/forms";
import { AdminHead, Panel, Scroll } from "@/components/admin/ui";
import { Badge } from "@/components/ui/bits";
export const metadata = { title: "Inventory" };
export default async function Inventory() {
  await requireAdmin("catalogue"); const list = await adminInventory(); const low = list.filter((i) => i.quantity <= i.low_stock_at).length;
  return <><AdminHead title="Inventory" /><Panel><p className="mb-4 text-soft">{low ? `${low} sizes are at or below their warning level. They are listed first.` : "Every size is above its warning level."} Orders reduce stock by themselves, and cancelled orders put it back.</p><Scroll label="Inventory"><table className="table"><thead><tr><th>Product</th><th>Availability</th><th className="!text-right">In stock, warn at</th></tr></thead><tbody>{list.map((i) => <tr key={i.id}><td className="min-w-48"><Link href={`/admin/products/${i.product_id}`} className="link">{i.product}</Link><br /><span className="text-sm text-soft">{i.variant}{i.sku && `, ${i.sku}`}</span></td><td>{i.status !== "active" ? <Badge>Not on sale</Badge> : i.quantity === 0 ? <Badge tone="bad">Sold out</Badge> : i.quantity <= i.low_stock_at ? <Badge tone="mango">Low</Badge> : <Badge tone="good">In stock</Badge>}</td><td><StockRow id={i.id} name={`${i.product}, ${i.variant}`} quantity={i.quantity} low={i.low_stock_at} /></td></tr>)}</tbody></table></Scroll></Panel></>;
}
