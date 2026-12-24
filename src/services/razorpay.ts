import "server-only";
import { one, query } from "@/lib/db";
import { env } from "@/lib/env";

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${env.razorpayApi}/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${env.razorpayKeyId}:${env.razorpaySecret}`).toString("base64") },
    body: body ? JSON.stringify(body) : undefined, cache: "no-store", signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} answered ${res.status}`);
  return res.json() as Promise<T>;
}
/** One Razorpay order per shop order. Retrying a payment reuses it. */
export async function ensureRazorpayOrder(order: { id: string; number: string; total: number }) {
  const existing = await one<{ provider_order_id: string }>("select provider_order_id from payments where order_id = $1 and provider_order_id is not null", [order.id]);
  if (existing) return existing.provider_order_id;
  const created = await call<{ id: string }>("/orders", { amount: order.total, currency: "INR", receipt: order.number, notes: { order_number: order.number } });
  await query("insert into payments (order_id, provider_order_id, amount) values ($1, $2, $3)", [order.id, created.id, order.total]);
  return created.id;
}
export const fetchPayment = (id: string) =>
  call<{ id: string; order_id: string; status: string; amount: number; currency: string }>(`/payments/${encodeURIComponent(id)}`);
/** Every payment attempt on a Razorpay order, for the "check payment" button in the admin. */
export const fetchOrderPayments = async (orderId: string) =>
  (await call<{ items: { id: string; order_id: string; status: string; amount: number; currency: string }[] }>(`/orders/${encodeURIComponent(orderId)}/payments`)).items;
