import "server-only";
import { randomInt } from "node:crypto";
import { json, one, query, tx, type Query } from "@/lib/db";
import type { User } from "@/lib/auth";
import { isoDay } from "@/lib/format";
import { deliveryFee, taxInside, nextStatuses, type Zone } from "@/lib/pricing";
import type { CheckoutData } from "@/lib/validation";
import { bestCoupon, getCart } from "./cart";
import { getSettings, type Settings } from "./settings";
import { razorpayReady } from "@/lib/env";

export type OrderItem = { name: string; variant_name: string; image: string; unit_price: number; quantity: number; variant_id: string | null; product_id: string | null };
export type OrderEvent = { status: string; note: string; created_at: Date };
export type Order = {
  id: string; number: string; access_token: string; user_id: string | null; name: string; email: string; phone: string;
  fulfilment: "delivery" | "pickup"; address: { line1: string; line2: string; city: string; state: string; pincode: string } | null;
  store_name: string | null; slot_date: Date | null; slot_label: string | null; status: string; payment_method: "razorpay" | "cod"; payment_status: string;
  subtotal: number; discount: number; delivery_fee: number; tax_included: number; total: number; coupon_code: string | null; notes: string;
  created_at: Date; items: OrderItem[]; events: OrderEvent[];
};
/** A problem the customer can act on. The message is shown as written. */
export class OrderError extends Error { constructor(message: string, public field?: string) { super(message); } }

const SELECT = `select o.*,
  (select jsonb_agg(to_jsonb(i) - 'order_id' order by i.name) from order_items i where i.order_id = o.id) as items,
  (select jsonb_agg(jsonb_build_object('status', e.status, 'note', e.note, 'created_at', e.created_at) order by e.created_at) from order_events e where e.order_id = o.id) as events
  from orders o`;
const UUID = /^[0-9a-f-]{36}$/i;

export const getOrderByToken = async (number: string, token: string) =>
  UUID.test(token) ? one<Order>(`${SELECT} where o.number = $1 and o.access_token = $2`, [number, token]) : undefined;
export const getOrderById = async (id: string) => (UUID.test(id) ? one<Order>(`${SELECT} where o.id = $1`, [id]) : undefined);
export const listUserOrders = (userId: string, limit = 50) => query<Order>(`${SELECT} where o.user_id = $1 order by o.created_at desc limit $2::int`, [userId, limit]);
/** Tracking needs the order number AND the phone or email on the order. */
export const trackOrder = (number: string, contact: string) => {
  const digits = contact.replace(/\D/g, "").slice(-10);
  return one<Order>(`${SELECT} where o.number = $1 and (o.email = $2 or (length($3) = 10 and o.phone = $3))`, [number, contact.trim().toLowerCase(), digits]);
};

export async function zoneFor(pincode: string, q: Query = query): Promise<Zone | null> {
  const zones = await q<Zone & { pincodes: string }>("select fee, free_over, min_order, pincodes from delivery_zones where is_active order by (pincodes = ''), name");
  return zones.find((z) => !z.pincodes.trim() || z.pincodes.split(/[\s,]+/).includes(pincode)) ?? null;
}

export type SlotOption = { value: string; date: string; day: string; label: string };
// Formatted on the server: browsers and Node punctuate Indian dates differently.
const dayName = (iso: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
/** Inside a transaction, pass both arguments: a query outside it would wait for it to finish. */
export async function availableSlots(q: Query = query, rules?: Settings["delivery"]): Promise<SlotOption[]> {
  const delivery = rules ?? (await getSettings()).delivery;
  if (!delivery.slots_enabled) return [];
  const slots = await q<{ id: string; label: string; starts_at: string; capacity: number | null }>("select id, label, starts_at::text, capacity from delivery_slots where is_active order by starts_at");
  const booked = await q<{ slot_id: string; date: string; n: number }>(
    "select slot_id, slot_date::text as date, count(*)::int as n from orders where slot_id is not null and slot_date >= $1::text::date and status <> 'cancelled' group by 1, 2", [isoDay()]);
  const now = Date.now();
  const out: SlotOption[] = [];
  for (let d = 0; d < delivery.days_ahead; d++) {
    const date = isoDay(d);
    for (const s of slots) {
      const starts = Date.parse(`${date}T${s.starts_at.slice(0, 5)}:00+05:30`);
      const taken = booked.find((b) => b.slot_id === s.id && b.date === date)?.n ?? 0;
      if (starts - now < 3_600_000 || (s.capacity && taken >= s.capacity)) continue;
      out.push({ value: `${date}|${s.id}`, date, day: dayName(date), label: s.label });
    }
  }
  return out;
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const orderNumber = () => "MIC-" + Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const event = (q: Query, orderId: string, status: string, note = "") =>
  q("insert into order_events (order_id, status, note) values ($1, $2, $3)", [orderId, status, note]);

export async function placeOrder(data: CheckoutData, user: User | null): Promise<Order> {
  await expireUnpaidOrders();
  const settings = await getSettings();
  const cart = await getCart();
  if (!cart.items.length) throw new OrderError("Your cart is empty.");
  if (data.payment_method === "cod" && !settings.payments.cod_enabled) throw new OrderError("Cash on delivery is switched off. Choose another way to pay.", "payment_method");
  if (data.payment_method === "razorpay" && !(settings.payments.online_enabled && razorpayReady)) throw new OrderError("Online payment is not available right now. Choose another way to pay.", "payment_method");
  const isDelivery = data.fulfilment === "delivery";
  if (isDelivery ? !settings.delivery.delivery_enabled : !settings.delivery.pickup_enabled) throw new OrderError(`${isDelivery ? "Delivery" : "Pickup"} is switched off right now.`, "fulfilment");

  const id = await tx(async (q) => {
    // 1. Lock the stock rows in a fixed order, then re-read prices from the database.
    const lines = [...cart.items].sort((a, b) => a.variantId.localeCompare(b.variantId));
    for (const line of lines) {
      const [row] = await q<{ quantity: number; price: number; ok: boolean }>(
        `select i.quantity, v.price, (v.is_active and p.status = 'active') as ok from inventory i join product_variants v on v.id = i.variant_id
         join products p on p.id = v.product_id where i.variant_id = $1 for update of i`, [line.variantId]);
      if (!row?.ok) throw new OrderError(`${line.name} is no longer on sale. Remove it from your cart to continue.`);
      if (row.quantity < line.quantity) throw new OrderError(row.quantity ? `Only ${row.quantity} of ${line.name} (${line.variantName}) left. Change the quantity in your cart.` : `${line.name} (${line.variantName}) just sold out. Remove it from your cart to continue.`);
      line.unitPrice = row.price;
    }
    // 2. Work out the money again on the server. Nothing from the browser is trusted.
    const { best } = await bestCoupon(lines, cart.enteredCode, q);
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const discount = best?.off ?? 0;
    let fee = 0;
    let store: { id: string; name: string } | undefined;
    if (isDelivery) {
      const zone = await zoneFor(data.pincode, q);
      if (!zone) throw new OrderError("We do not deliver to that PIN code yet.", "pincode");
      if (subtotal - discount < zone.min_order) throw new OrderError(`Delivery to that PIN code needs an order of ₹${zone.min_order / 100} or more.`, "pincode");
      fee = deliveryFee(zone, subtotal - discount);
    } else {
      store = (await q<{ id: string; name: string }>("select id, name from stores where id::text = $1 and is_active and offers_pickup", [data.store_id]))[0];
      if (!store) throw new OrderError("Choose a store for pickup.", "store_id");
      const missing = await q<{ name: string }>(
        `select p.name from products p where p.id::text in (select jsonb_array_elements_text($1::text::jsonb)) and not exists
         (select 1 from store_products sp where sp.store_id = $2 and sp.product_id = p.id) limit 1`, [json(lines.map((l) => l.productId)), store.id]);
      if (missing[0]) throw new OrderError(`${missing[0].name} is not available at ${store.name}.`, "store_id");
    }
    // 3. Delivery slot, if slots are in use.
    let slot: { id: string; date: string; label: string } | null = null;
    if (settings.delivery.slots_enabled) {
      const [date, slotId] = data.slot.split("|");
      if (slotId && UUID.test(slotId)) await q("select id from delivery_slots where id = $1 for update", [slotId]);
      const options = await availableSlots(q, settings.delivery);
      const chosen = options.find((o) => o.value === data.slot);
      if (options.length && !chosen) throw new OrderError(data.slot ? "That time has just filled up. Pick another." : "Pick a time.", "slot");
      if (chosen) slot = { id: slotId, date, label: chosen.label };
    }
    // 4. Coupon limits, counted under a lock.
    if (best) {
      const [c] = await q<{ ok: boolean; per_customer_limit: number | null }>("select (usage_limit is null or used_count < usage_limit) as ok, per_customer_limit from coupons where id = $1 for update", [best.coupon.id]);
      if (!c.ok) throw new OrderError(`${best.coupon.code} has just been used up. Remove it from your cart to continue.`);
      if (c.per_customer_limit) {
        const [used] = await q<{ n: number }>("select count(*)::int as n from coupon_redemptions where coupon_id = $1 and (phone = $2 or user_id = $3)", [best.coupon.id, data.phone, user?.id ?? null]);
        if (used.n >= c.per_customer_limit) throw new OrderError(`You have already used ${best.coupon.code}. Remove it from your cart to continue.`);
      }
      await q("update coupons set used_count = used_count + 1 where id = $1", [best.coupon.id]);
    }
    const total = subtotal - discount + fee;
    if (data.payment_method === "razorpay" && total < 100) throw new OrderError("Online payment needs a total of ₹1 or more.", "payment_method");
    const cod = data.payment_method === "cod";
    const [order] = await q<{ id: string }>(
      `insert into orders (number, user_id, name, email, phone, fulfilment, address, store_id, store_name, slot_id, slot_date, slot_label, status,
         payment_method, payment_status, subtotal, discount, delivery_fee, tax_included, total, coupon_code, notes)
       values ($1,$2,$3,$4,$5,$6,$7::text::jsonb,$8,$9,$10,$11::text::date,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22) returning id`,
      [orderNumber(), user?.id ?? null, data.name, data.email, data.phone, data.fulfilment,
        isDelivery ? json({ line1: data.line1, line2: data.line2, city: data.city, state: data.state, pincode: data.pincode }) : null,
        store?.id ?? null, store?.name ?? null, slot?.id ?? null, slot?.date ?? null, slot?.label ?? null,
        cod ? "placed" : "pending_payment", data.payment_method, cod ? "cod_due" : "pending",
        subtotal, discount, fee, taxInside(subtotal - discount, settings.tax.rate_percent), total, best?.coupon.code ?? null, data.notes]);
    for (const l of lines) {
      await q("insert into order_items (order_id, product_id, variant_id, name, variant_name, image, unit_price, quantity) values ($1,$2,$3,$4,$5,$6,$7,$8)",
        [order.id, l.productId, l.variantId, l.name, l.variantName, l.image, l.unitPrice, l.quantity]);
      await q("update inventory set quantity = quantity - $2::int, updated_at = now() where variant_id = $1", [l.variantId, l.quantity]);
    }
    if (best) await q("insert into coupon_redemptions (coupon_id, order_id, user_id, phone) values ($1,$2,$3,$4)", [best.coupon.id, order.id, user?.id ?? null, data.phone]);
    await event(q, order.id, cod ? "placed" : "pending_payment");
    if (user && isDelivery && data.save_address)
      await q("insert into addresses (user_id, name, phone, line1, line2, city, state, pincode, is_default) values ($1,$2,$3,$4,$5,$6,$7,$8, not exists (select 1 from addresses where user_id = $1))",
        [user.id, data.name, data.phone, data.line1, data.line2, data.city, data.state, data.pincode]);
    // Online orders keep the cart until the payment is verified.
    if (cod) await emptyCart(q, cart.id!);
    return order.id;
  });
  return (await getOrderById(id))!;
}
const emptyCart = async (q: Query, cartId: string) => {
  await q("delete from cart_items where cart_id = $1", [cartId]);
  await q("update carts set coupon_code = null where id = $1", [cartId]);
};
/** Called from the browser that just paid, once the server has verified the money. */
export async function clearCurrentCart() {
  const cart = await getCart();
  if (cart.id) await emptyCart(query, cart.id);
}

/** Cancels once, puts the stock back and frees the coupon. Safe to call twice. */
export async function cancelOrder(orderId: string, note: string, allowedFrom: string[]) {
  return tx(async (q) => {
    const [o] = await q<{ status: string }>("select status from orders where id = $1 for update", [orderId]);
    if (!o || !allowedFrom.includes(o.status)) return false;
    await q(`update orders set status = 'cancelled', updated_at = now(),
      payment_status = case when payment_status = 'paid' then 'refund_due' when payment_status in ('refund_due', 'refunded') then payment_status else 'void' end where id = $1`, [orderId]);
    await q("update inventory i set quantity = i.quantity + s.n, updated_at = now() from (select variant_id, sum(quantity)::int as n from order_items where order_id = $1 group by variant_id) s where i.variant_id = s.variant_id", [orderId]);
    const [used] = await q<{ coupon_id: string }>("delete from coupon_redemptions where order_id = $1 returning coupon_id", [orderId]);
    if (used) await q("update coupons set used_count = greatest(0, used_count - 1) where id = $1", [used.coupon_id]);
    await event(q, orderId, "cancelled", note);
    return true;
  });
}
/** Clears expired counters, old webhook ids and carts guests left behind. Runs now and then after an order. */
export async function housekeeping() {
  await query("delete from rate_limits where resets_at < now() - interval '1 day'");
  await query("delete from webhook_events where received_at < now() - interval '90 days'");
  await query("delete from carts where user_id is null and updated_at < now() - interval '90 days'");
  await query("delete from wishlists where user_id is null and created_at < now() - interval '180 days'");
}
/** Unpaid online orders hold stock for 30 minutes, then let it go. */
export async function expireUnpaidOrders() {
  const old = await query<{ id: string }>("select id from orders where status = 'pending_payment' and created_at < now() - interval '30 minutes' limit 50");
  for (const o of old) await cancelOrder(o.id, "Payment was not completed in time", ["pending_payment"]);
}

export async function advanceOrder(orderId: string, to: string, note: string) {
  if (to === "cancelled") return cancelOrder(orderId, note || "Cancelled by the shop", ["pending_payment", "placed", "preparing", "ready", "dispatched"]);
  return tx(async (q) => {
    const [o] = await q<{ status: string; fulfilment: string }>("select status, fulfilment from orders where id = $1 for update", [orderId]);
    if (!o || !nextStatuses(o.status, o.fulfilment).includes(to)) return false;
    // Cash is collected on handover, so a delivered cash order becomes paid.
    await q("update orders set status = $2, updated_at = now(), payment_status = case when $2 = 'delivered' and payment_status = 'cod_due' then 'paid' else payment_status end where id = $1", [orderId, to]);
    await event(q, orderId, to, note);
    return true;
  });
}

/** The only place an online order becomes paid. Callers must have verified the payment with Razorpay first. */
export async function recordCapturedPayment(providerOrderId: string, providerPaymentId: string, amount: number) {
  let order: string | null = null, confirmed = false;
  const result = await tx(async (q) => {
    const [p] = await q<{ id: string; order_id: string; amount: number; status: string }>("select id, order_id, amount, status from payments where provider_order_id = $1 for update", [providerOrderId]);
    if (!p) return "unknown" as const;
    if (p.status === "captured" || p.status === "refunded") return "already" as const;
    if (p.amount !== amount) return "amount_mismatch" as const;
    await q("update payments set status = 'captured', provider_payment_id = $2, updated_at = now() where id = $1", [p.id, providerPaymentId]);
    const [o] = await q<{ status: string }>("select status from orders where id = $1 for update", [p.order_id]);
    if (o.status === "cancelled") {
      await q("update orders set payment_status = 'refund_due', updated_at = now() where id = $1", [p.order_id]);
      await event(q, p.order_id, "cancelled", "Payment arrived after the order was cancelled. A refund is due.");
    } else {
      await q("update orders set payment_status = 'paid', status = 'placed', updated_at = now() where id = $1", [p.order_id]);
      await event(q, p.order_id, "placed", "Payment verified");
    }
    order = p.order_id; confirmed = o.status !== "cancelled";
    return "recorded" as const;
  });
  return { result, orderId: confirmed ? order : null } as { result: typeof result; orderId: string | null };
}
export async function recordFailedPayment(providerOrderId: string) {
  await query(`with p as (update payments set status = 'failed', updated_at = now() where provider_order_id = $1 and status = 'created' returning order_id)
    update orders set payment_status = 'failed', updated_at = now() where id in (select order_id from p) and status = 'pending_payment'`, [providerOrderId]);
}
export async function recordRefund(providerPaymentId: string, amount: number) {
  await query(`with p as (update payments set status = 'refunded', updated_at = now() where provider_payment_id = $1 and amount <= $2::int returning order_id)
    update orders set payment_status = 'refunded', updated_at = now() where id in (select order_id from p)`, [providerPaymentId, amount]); // part refunds are left for the shop to handle
}
