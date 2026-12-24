import "server-only";
import { query } from "@/lib/db";
import { env } from "@/lib/env";
import { day, inr, paymentLabel, statusLabel } from "@/lib/format";
import { getSettings } from "./settings";
import { getOrderById, type Order } from "./orders";

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ").slice(0, 200);

/** Sends through Resend. Without a key nothing is sent and the shop works as before. Never throws. */
async function send(to: string | undefined, subject: string, html: string, replyTo?: string) {
  if (!to || !env.resendKey || !env.emailFrom) return;
  try {
    const res = await fetch(`${env.resendApi}/emails`, { method: "POST", headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ from: env.emailFrom, to: [to], subject: oneLine(subject), html: page(html), ...(replyTo && { reply_to: replyTo }) }) });
    if (!res.ok) console.error(`Email "${oneLine(subject)}" was refused: ${res.status}`);
  } catch (e) { console.error(`Email "${oneLine(subject)}" failed`, e); }
}
const page = (body: string) => `<!doctype html><html lang="en"><body style="margin:0;background:#fff5e9;font-family:Arial,sans-serif;color:#24133f"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:24px" cellpadding="0" cellspacing="0"><tr><td style="background:#321078;border-radius:24px 24px 0 0;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold">Malik Ice Cream</td></tr><tr><td style="padding:28px;font-size:16px;line-height:1.55">${body}</td></tr></table></td></tr></table></body></html>`;
const button = (href: string, text: string) => `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#ffc94a;color:#24133f;padding:13px 24px;border-radius:99px;font-weight:bold;text-decoration:none">${esc(text)}</a></p>`;
const h = (text: string) => `<h1 style="font-size:24px;margin:0 0 12px">${esc(text)}</h1>`;
const lines = (o: Order) => `<table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="border-collapse:collapse">${o.items.map((i) => `<tr style="border-bottom:1px solid #e9dccb"><td>${i.quantity} × ${esc(i.name)}, ${esc(i.variant_name)}</td><td align="right">${inr(i.unit_price * i.quantity)}</td></tr>`).join("")}${o.discount ? `<tr><td>Discount</td><td align="right">-${inr(o.discount)}</td></tr>` : ""}<tr><td>${o.fulfilment === "pickup" ? "Pickup" : "Delivery"}</td><td align="right">${o.delivery_fee ? inr(o.delivery_fee) : "Free"}</td></tr><tr><td><strong>Total</strong></td><td align="right"><strong>${inr(o.total)}</strong></td></tr></table>`;
const where = (o: Order) => o.fulfilment === "pickup" ? `Pick up from ${esc(o.store_name)}` : o.address ? `Delivering to ${esc([o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(", "))}` : "";
const when = (o: Order) => (o.slot_date ? `<br>${esc(day(o.slot_date))}, ${esc(o.slot_label)}` : "");
const link = (o: Order) => `${env.siteUrl}/order-success?order=${o.number}&key=${o.access_token}`;

/** Customer confirmation, shop alert and low stock warning. Called once an order is confirmed. */
export async function orderConfirmed(orderId: string) {
  const o = await getOrderById(orderId); if (!o) return;
  const low = await query<{ name: string; variant: string; quantity: number }>("select p.name, v.name as variant, i.quantity from order_items oi join inventory i on i.variant_id = oi.variant_id join product_variants v on v.id = i.variant_id join products p on p.id = v.product_id where oi.order_id = $1 and i.quantity <= i.low_stock_at", [orderId]);
  await Promise.all([
    send(o.email, `Your Malik Ice Cream order ${o.number}`, `${h(`Thank you, ${o.name.split(" ")[0]}`)}<p>Your order <strong>${o.number}</strong> is in. Payment: ${esc(paymentLabel(o.payment_status, o.fulfilment).toLowerCase())}.</p>${lines(o)}<p>${where(o)}${when(o)}</p>${button(link(o), "See your order")}`),
    send(env.shopEmail, `New order ${o.number}, ${inr(o.total)}`, `${h("New order")}<p><strong>${o.number}</strong> from ${esc(o.name)}, ${esc(o.phone)}. ${esc(paymentLabel(o.payment_status, o.fulfilment))}.</p>${lines(o)}<p>${where(o)}${when(o)}${o.notes ? `<br>Note: ${esc(o.notes)}` : ""}</p>${button(`${env.siteUrl}/admin/orders/${o.id}`, "Open in admin")}`),
    low.length ? send(env.shopEmail, `Low stock: ${low.map((l) => l.name).join(", ")}`, `${h("Running low")}<ul>${low.map((l) => `<li>${esc(l.name)}, ${esc(l.variant)}: ${l.quantity ? `${l.quantity} left` : "sold out"}</li>`).join("")}</ul>${button(`${env.siteUrl}/admin/inventory`, "Open inventory")}`) : null,
  ]);
}
const NEWS: Record<string, (o: Order) => string> = {
  ready: (o) => `Your order is ready to collect from ${esc(o.store_name)}. Bring your order number.`,
  dispatched: () => "Your order is on its way. Please keep your phone nearby and some room in the freezer.",
  delivered: (o) => (o.fulfilment === "pickup" ? "Your order has been collected." : "Your order has been delivered.") + " Put any leftovers in the freezer straight away.",
  cancelled: (o) => `Your order was cancelled.${o.payment_status === "refund_due" ? " We will refund your payment to the method you paid with." : ""}`,
};
export async function orderMoved(orderId: string) {
  const o = await getOrderById(orderId); if (!o || !NEWS[o.status]) return;
  await send(o.email, `${statusLabel(o.status, o.fulfilment)}: order ${o.number}`, `${h(statusLabel(o.status, o.fulfilment))}<p>${NEWS[o.status](o)}</p>${button(link(o), "See your order")}`);
  if (o.status === "cancelled" && o.payment_status === "refund_due") await send(env.shopEmail, `Refund due on ${o.number}`, `${h("Refund due")}<p>${o.number} was cancelled after payment. Refund ${inr(o.total)} in the Razorpay dashboard.</p>${button(`${env.siteUrl}/admin/orders/${o.id}`, "Open in admin")}`);
}
export async function contactReceived(m: { name: string; email: string; phone: string; subject: string; message: string }) {
  const { brand } = await getSettings();
  await send(env.shopEmail || brand.email, `Message: ${m.subject}`, `${h(m.subject)}<p style="white-space:pre-line">${esc(m.message)}</p><p>${esc(m.name)}, ${esc(m.email)}${m.phone ? `, ${esc(m.phone)}` : ""}</p>`, m.email);
}
