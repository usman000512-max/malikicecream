import { after } from "next/server";
import { one, query } from "@/lib/db";
import { env } from "@/lib/env";
import { validWebhookSignature } from "@/lib/signature";
import { orderConfirmed } from "@/services/email";
import { recordCapturedPayment, recordFailedPayment, recordRefund } from "@/services/orders";

type Event = { event: string; payload?: { payment?: { entity: { id: string; order_id: string; amount: number; currency: string } }; refund?: { entity: { payment_id: string; amount: number } } } };

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!env.razorpayWebhookSecret || !validWebhookSignature(raw, signature, env.razorpayWebhookSecret)) return new Response("Bad signature", { status: 400 });
  const body = JSON.parse(raw) as Event;
  const id = request.headers.get("x-razorpay-event-id") ?? signature;
  if (await one("select 1 from webhook_events where id = $1", [id])) return new Response("Already handled");

  const payment = body.payload?.payment?.entity;
  if (body.event === "payment.captured" && payment?.currency === "INR") {
    const { result, orderId } = await recordCapturedPayment(payment.order_id, payment.id, payment.amount);
    if (orderId) after(() => orderConfirmed(orderId));
    if (result === "unknown" || result === "amount_mismatch") console.error(`Razorpay webhook: ${result} for ${payment.order_id}`);
  }
  if (body.event === "payment.failed" && payment) await recordFailedPayment(payment.order_id);
  if (body.event === "refund.processed" && body.payload?.refund) await recordRefund(body.payload.refund.entity.payment_id, body.payload.refund.entity.amount);
  // Stored last: if anything above throws, Razorpay retries and we run again.
  await query("insert into webhook_events (id, event) values ($1, $2) on conflict do nothing", [id, body.event]);
  return new Response("OK");
}
