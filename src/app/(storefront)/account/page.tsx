import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { day, inr, statusLabel } from "@/lib/format";
import { seo } from "@/lib/seo";
import { getWishlist } from "@/services/cart";
import { listUserOrders } from "@/services/orders";
import { Badge } from "@/components/ui/bits";
export const metadata = seo("My account", "Your Malik Ice Cream account.", "/account", undefined, true);
export default async function Account() {
  const user = await requireUser("/account");
  const [orders, wish, address] = await Promise.all([listUserOrders(user.id, 3), getWishlist(), one<{ label: string; line1: string; city: string; pincode: string }>("select * from addresses where user_id = $1 order by is_default desc limit 1", [user.id])]);
  return (
    <>
      <h1 className="h-xl">Hello, {user.full_name.split(" ")[0] || "there"}</h1>
      <section aria-labelledby="recent" className="sheet mt-8 p-7 md:p-9"><div className="mb-3 flex items-baseline justify-between"><h2 id="recent" className="h-md">Recent orders</h2>{orders.length > 0 && <Link href="/account/orders" className="link">See all</Link>}</div>
        {orders.length ? <ul className="divide-y divide-line">{orders.map((o) => <li key={o.id}><Link href={`/account/orders#${o.number}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:underline"><span><strong>{o.number}</strong><span className="block text-sm text-soft">{day(o.created_at)}, {o.items.length} {o.items.length === 1 ? "item" : "items"}</span></span><span className="flex items-center gap-4"><Badge tone={o.status === "cancelled" ? "bad" : o.status === "delivered" ? "good" : "mango"}>{statusLabel(o.status, o.fulfilment)}</Badge><strong className="tabular-nums">{inr(o.total)}</strong></span></Link></li>)}</ul>
          : <p className="text-soft">No orders yet. <Link href="/shop" className="link text-ink">Pick your first ice cream</Link>.</p>}</section>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Tile title="Address" href="/account/addresses" link={address ? "Manage" : "Add one"} className="bg-blush">{address ? <><strong>{address.label}</strong><br />{address.line1}, {address.city} {address.pincode}</> : "Save an address to check out faster."}</Tile>
        <Tile title="Wishlist" href="/wishlist" link="Open" className="bg-mango">{wish.length ? `${wish.length} saved for later.` : "Tap the heart on anything you want to remember."}</Tile>
        <Tile title="Details" href="/account/settings" link="Edit" className="bg-lilac"><span className="break-words">{user.email}</span><br />{user.phone ?? "No phone number yet"}</Tile>
      </div>
    </>
  );
}
const Tile = ({ title, href, link, className, children }: { title: string; href: string; link: string; className: string; children: React.ReactNode }) => <section className={`flex flex-col rounded-card p-7 ${className}`}><h2 className="h-md">{title}</h2><p className="mb-5 mt-2 flex-1">{children}</p><Link href={href} className="btn btn-grape btn-sm self-start" aria-label={`${link}: ${title}`}>{link}</Link></section>;
