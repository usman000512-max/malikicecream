import "server-only";
import { cookies } from "next/headers";
import { one, query, tx, type Query } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { secureCookies } from "@/lib/env";
import { discountFor, subtotalOf, type Coupon } from "@/lib/pricing";
import { LIVE_COUPON } from "./catalogue";

const CART = "malik_cart";
const WISH = "malik_wishlist";
export const MAX_QTY = 20;
const UUID = /^[0-9a-f-]{36}$/i;
type Table = "carts" | "wishlists";
const cookieName = (t: Table) => (t === "carts" ? CART : WISH);

export type CartLine = { variantId: string; productId: string; slug: string; name: string; variantName: string; image: string; colour: string; unitPrice: number; quantity: number; stock: number; combo: boolean };
export type CartView = {
  items: CartLine[]; count: number; subtotal: number; discount: number; total: number;
  coupon: { code: string; title: string; automatic: boolean } | null;
  enteredCode: string | null; couponNote: string | null; hint: string | null; blocked: boolean;
};

/** Signed-in people have one saved list. Guests have one behind a random, httpOnly cookie. */
async function findList(table: Table): Promise<string | null> {
  const user = await getUser();
  if (user) return (await one<{ id: string }>(`select id from ${table} where user_id = $1`, [user.id]))?.id ?? null;
  const id = (await cookies()).get(cookieName(table))?.value;
  if (!id || !UUID.test(id)) return null;
  return (await one<{ id: string }>(`select id from ${table} where id = $1 and user_id is null`, [id]))?.id ?? null;
}
async function ensureList(table: Table): Promise<string> {
  const found = await findList(table);
  if (found) return found;
  const user = await getUser();
  const made = await one<{ id: string }>(
    `insert into ${table} (user_id) values ($1) on conflict (user_id) do update set user_id = excluded.user_id returning id`, [user?.id ?? null]);
  if (!user) (await cookies()).set(cookieName(table), made!.id, { httpOnly: true, sameSite: "lax", secure: secureCookies, path: "/", maxAge: 90 * 86400 });
  return made!.id;
}
/** After sign-in, move whatever the guest had into the account. */
export async function mergeGuestLists(userId: string) {
  const store = await cookies();
  for (const table of ["carts", "wishlists"] as const) {
    const guest = store.get(cookieName(table))?.value;
    if (!guest || !UUID.test(guest)) continue;
    await tx(async (q) => {
      const [from] = await q(`select id from ${table} where id = $1 and user_id is null for update`, [guest]);
      if (!from) return;
      const [to] = await q<{ id: string }>(`insert into ${table} (user_id) values ($1) on conflict (user_id) do update set user_id = excluded.user_id returning id`, [userId]);
      if (table === "carts") {
        await q(`insert into cart_items (cart_id, variant_id, quantity) select $1, variant_id, quantity from cart_items where cart_id = $2
                 on conflict (cart_id, variant_id) do update set quantity = least(${MAX_QTY}, greatest(cart_items.quantity, excluded.quantity))`, [to.id, guest]);
        await q("update carts set coupon_code = coalesce(coupon_code, (select coupon_code from carts where id = $2)) where id = $1", [to.id, guest]);
      } else {
        await q("insert into wishlist_items (wishlist_id, product_id) select $1, product_id from wishlist_items where wishlist_id = $2 on conflict do nothing", [to.id, guest]);
      }
      await q(`delete from ${table} where id = $1`, [guest]);
    });
    store.delete(cookieName(table));
  }
}

const COUPON_COLUMNS = "id, code, title, kind, value, buy_qty, free_qty, max_discount, min_subtotal, auto_apply";
/** The automatic offer, or the entered code when that saves more. */
export async function bestCoupon(lines: CartLine[], entered: string | null, q: Query = query) {
  const live = await q<Coupon>(`select ${COUPON_COLUMNS} from coupons where ${LIVE_COUPON} and (auto_apply or code = $1)`, [entered]);
  let best: { coupon: Coupon; off: number } | null = null;
  for (const coupon of live) {
    const off = discountFor(coupon, lines);
    if (off > 0 && (!best || off > best.off)) best = { coupon, off };
  }
  return { best, live };
}

export async function getCart(): Promise<CartView & { id: string | null }> {
  const id = await findList("carts");
  const items = id ? await query<CartLine>(
    `select v.id as "variantId", p.id as "productId", p.slug, p.name, v.name as "variantName", v.price as "unitPrice", ci.quantity,
       coalesce(inv.quantity, 0) as stock, p.counts_for_combo as combo, coalesce(f.colour, '#F45B9A') as colour,
       coalesce((select url from product_images i where i.product_id = p.id order by i.sort limit 1), '') as image
     from cart_items ci join product_variants v on v.id = ci.variant_id and v.is_active
     join products p on p.id = v.product_id and p.status = 'active'
     left join flavours f on f.id = p.flavour_id left join inventory inv on inv.variant_id = v.id
     where ci.cart_id = $1 order by ci.created_at, ci.id`, [id]) : [];
  const entered = id ? (await one<{ coupon_code: string | null }>("select coupon_code from carts where id = $1", [id]))?.coupon_code ?? null : null;
  const { best, live } = await bestCoupon(items, entered);
  const subtotal = subtotalOf(items);
  const discount = best?.off ?? 0;

  let couponNote: string | null = null;
  if (entered && best?.coupon.code !== entered) {
    const mine = live.find((c) => c.code === entered);
    couponNote = !mine ? `${entered} is no longer available.`
      : subtotal < mine.min_subtotal ? `${entered} starts working at a subtotal of ₹${mine.min_subtotal / 100}.`
      : best ? `The automatic offer saves you more than ${entered}, so we used that.` : `${entered} does not apply to this cart.`;
  }
  const bundle = live.find((c) => c.kind === "bundle" && c.auto_apply);
  let hint: string | null = null;
  if (bundle) {
    const cups = items.filter((i) => i.combo).reduce((n, i) => n + i.quantity, 0);
    if (cups % (bundle.buy_qty + bundle.free_qty) === bundle.buy_qty) hint = bundle.free_qty === 1 ? "Add one more cup and the lowest-priced one is free." : `Add ${bundle.free_qty} more cups and they are free.`;
  }
  return {
    id, items, count: items.reduce((n, i) => n + i.quantity, 0), subtotal, discount, total: subtotal - discount,
    coupon: best ? { code: best.coupon.code, title: best.coupon.title, automatic: best.coupon.auto_apply } : null,
    enteredCode: entered, couponNote, hint, blocked: items.some((i) => i.quantity > i.stock),
  };
}

export type Result = { ok: true; message?: string } | { ok: false; message: string };

export async function setCartItem(variantId: string, quantity: number, mode: "add" | "set"): Promise<Result> {
  const v = await one<{ stock: number; name: string }>(
    `select coalesce(i.quantity, 0) as stock, p.name from product_variants v join products p on p.id = v.product_id left join inventory i on i.variant_id = v.id
     where v.id = $1 and v.is_active and p.status = 'active'`, [variantId]);
  if (!v) return { ok: false, message: "That product is no longer on sale." };
  const cart = await ensureList("carts");
  const current = (await one<{ quantity: number }>("select quantity from cart_items where cart_id = $1 and variant_id = $2", [cart, variantId]))?.quantity ?? 0;
  const wanted = mode === "add" ? current + quantity : quantity;
  if (wanted <= 0) { await query("delete from cart_items where cart_id = $1 and variant_id = $2", [cart, variantId]); return { ok: true }; }
  if (v.stock === 0) return { ok: false, message: `${v.name} is sold out in that size.` };
  if (wanted > v.stock && wanted > current) return { ok: false, message: `Only ${v.stock} left in that size.` };
  if (wanted > MAX_QTY) return { ok: false, message: `You can order up to ${MAX_QTY} of one item. Contact us for bigger orders.` };
  await query(`insert into cart_items (cart_id, variant_id, quantity) values ($1, $2, $3) on conflict (cart_id, variant_id) do update set quantity = excluded.quantity`, [cart, variantId, wanted]);
  await query("update carts set updated_at = now() where id = $1", [cart]);
  return { ok: true };
}
export async function setCoupon(code: string | null): Promise<Result> {
  const cart = await ensureList("carts");
  if (code) {
    const found = await one<{ auto_apply: boolean }>(`select auto_apply from coupons where code = $1 and ${LIVE_COUPON}`, [code]);
    if (!found) return { ok: false, message: "We could not find an active coupon with that code." };
    if (found.auto_apply) return { ok: true, message: "That offer applies by itself. No code needed." };
  }
  await query("update carts set coupon_code = $2 where id = $1", [cart, code]);
  return { ok: true };
}

export async function getWishlist(): Promise<string[]> {
  const id = await findList("wishlists");
  if (!id) return [];
  return (await query<{ product_id: string }>("select product_id from wishlist_items where wishlist_id = $1 order by created_at desc", [id])).map((r) => r.product_id);
}
export async function toggleWishlist(productId: string): Promise<boolean> {
  const id = await ensureList("wishlists");
  const removed = await one("delete from wishlist_items where wishlist_id = $1 and product_id = $2 returning product_id", [id, productId]);
  if (removed) return false;
  await query("insert into wishlist_items (wishlist_id, product_id) select $1, id from products where id = $2 on conflict do nothing", [id, productId]);
  return true;
}
